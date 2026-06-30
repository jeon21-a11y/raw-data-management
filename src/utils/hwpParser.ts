import JSZip from 'jszip';
import { ParsedDataResult, ValidationError, CategoryType } from '../types';

function cleanStr(val: any): string {
  if (val === undefined || val === null) return '';
  return String(val).trim();
}

function parseCategory(val: string, sheetName: string, rowNum: number, errors: ValidationError[], name: string): CategoryType {
  const norm = val.replace(/\s+/g, '');
  if (norm === '재학생') return '재학생';
  if (norm === '지역청년') return '지역청년';
  if (norm === '졸업생') return '졸업생';
  
  errors.push({
    sheet: sheetName,
    row: rowNum,
    column: '구분',
    type: 'invalid_category',
    message: val ? `'${val}'은 정의되지 않은 구분값입니다. '기타'로 분류되었습니다.` : `구분값이 비어 있어 '기타'로 분류되었습니다.`,
    name: name || '미상'
  });
  
  return '기타';
}

function findElementsByLocalName(node: Node, localName: string, results: Element[] = []): Element[] {
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as Element;
    const name = el.localName || el.tagName.split(':').pop();
    if (name?.toLowerCase() === localName.toLowerCase()) {
      results.push(el);
    }
  }
  for (let i = 0; i < node.childNodes.length; i++) {
    findElementsByLocalName(node.childNodes[i], localName, results);
  }
  return results;
}

export async function parseHwpxFile(arrayBuffer: ArrayBuffer): Promise<ParsedDataResult> {
  const result: ParsedDataResult = {
    programs: [],
    consultations: [],
    matchings: [],
    errors: [],
    isValid: true,
    sheetsChecked: {
      programs: false,
      consultations: false,
      matchings: false
    },
    missingSheets: []
  };

  try {
    const zip = await JSZip.loadAsync(arrayBuffer);
    
    // Find section files
    const sectionFiles = Object.keys(zip.files).filter(
      name => name.startsWith('Contents/section') && name.endsWith('.xml')
    );

    if (sectionFiles.length === 0) {
      result.isValid = false;
      result.errors.push({
        sheet: '한글파일',
        row: 1,
        column: '포맷',
        type: 'empty_field',
        message: 'HWPX 파일 구조가 올바르지 않습니다 (Contents/section0.xml 누락).',
        name: '포맷 확인'
      });
      return result;
    }

    // Accumulate all 2D tables from all sections
    const extractedTables: { rows: string[][] }[] = [];

    for (const fileName of sectionFiles) {
      const xmlText = await zip.files[fileName].async('text');
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

      // Find all tables
      const tblElements = findElementsByLocalName(xmlDoc, 'tbl');

      for (const tbl of tblElements) {
        const rows: string[][] = [];
        const trElements = findElementsByLocalName(tbl, 'tr');

        for (const tr of trElements) {
          // Check that this row belongs to this table directly (is not inside another tbl)
          let parentTbl: Node | null = tr.parentNode;
          while (parentTbl && (parentTbl.nodeName.split(':').pop()?.toLowerCase() !== 'tbl')) {
            parentTbl = parentTbl.parentNode;
          }
          if (parentTbl !== tbl) {
            continue;
          }

          const cells: string[] = [];
          const tcElements = findElementsByLocalName(tr, 'tc');

          for (const tc of tcElements) {
            let parentTr: Node | null = tc.parentNode;
            while (parentTr && (parentTr.nodeName.split(':').pop()?.toLowerCase() !== 'tr')) {
              parentTr = parentTr.parentNode;
            }
            if (parentTr !== tr) {
              continue;
            }

            // Join all t elements in this cell
            const tElements = findElementsByLocalName(tc, 't');
            const textVal = tElements.map(t => t.textContent || '').join('').trim();
            cells.push(textVal);
          }

          if (cells.length > 0) {
            rows.push(cells);
          }
        }

        if (rows.length > 0) {
          extractedTables.push({ rows });
        }
      }
    }

    // Classify extracted tables by searching for headers in the first 10 rows
    for (const table of extractedTables) {
      const rows = table.rows;
      
      let headerIdx = -1;
      let matchedType: 'programs' | 'consultations' | 'matchings' | null = null;
      let headerMap: Record<string, number> = {};

      for (let i = 0; i < Math.min(rows.length, 10); i++) {
        const row = rows[i];
        const normalizedRowCells = row.map(cell => cleanStr(cell).replace(/\s+/g, ''));

        // Check for '취업프로그램' headers
        const progRequired = ['프로그램 구분', '프로그램명', '구분', '식별코드', '성별', '이름'];
        const progMatches = progRequired.filter(req => 
          normalizedRowCells.some(cell => cell.includes(req.replace(/\s+/g, '')) || req.replace(/\s+/g, '').includes(cell))
        );

        // Check for '상담' headers
        const consRequired = ['상담명', '구분', '식별코드', '성별', '이름'];
        const consMatches = consRequired.filter(req => 
          normalizedRowCells.some(cell => cell.includes(req.replace(/\s+/g, '')) || req.replace(/\s+/g, '').includes(cell))
        );

        // Check for '기업-청년연계' headers
        const matchRequired = ['프로그램명', '구분', '식별코드', '성별', '이름'];
        const matchMatches = matchRequired.filter(req => 
          normalizedRowCells.some(cell => cell.includes(req.replace(/\s+/g, '')) || req.replace(/\s+/g, '').includes(cell))
        );

        // Classify based on matches
        if (progMatches.length >= 4 && normalizedRowCells.some(c => c.includes('프로그램구분'))) {
          matchedType = 'programs';
          headerIdx = i;
          progRequired.forEach(req => {
            const idx = row.findIndex(c => cleanStr(c).replace(/\s+/g, '').includes(req.replace(/\s+/g, '')));
            headerMap[req] = idx;
          });
          break;
        } else if (consMatches.length >= 3 && normalizedRowCells.some(c => c.includes('상담명'))) {
          matchedType = 'consultations';
          headerIdx = i;
          consRequired.forEach(req => {
            const idx = row.findIndex(c => cleanStr(c).replace(/\s+/g, '').includes(req.replace(/\s+/g, '')));
            headerMap[req] = idx;
          });
          break;
        } else if (matchMatches.length >= 3 && !normalizedRowCells.some(c => c.includes('프로그램구분')) && normalizedRowCells.some(c => c.includes('프로그램명'))) {
          matchedType = 'matchings';
          headerIdx = i;
          matchRequired.forEach(req => {
            const idx = row.findIndex(c => cleanStr(c).replace(/\s+/g, '').includes(req.replace(/\s+/g, '')));
            headerMap[req] = idx;
          });
          break;
        }
      }

      if (matchedType && headerIdx !== -1) {
        for (let i = headerIdx + 1; i < rows.length; i++) {
          const row = rows[i];
          if (!row || row.length === 0) continue;
          
          const hasContent = row.some(cell => cleanStr(cell) !== '');
          if (!hasContent) continue;

          if (matchedType === 'programs') {
            const programCategory = cleanStr(row[headerMap['프로그램 구분']]);
            const programName = cleanStr(row[headerMap['프로그램명']]);
            const rawCategory = cleanStr(row[headerMap['구분']]);
            const idCode = cleanStr(row[headerMap['식별코드']]);
            const gender = cleanStr(row[headerMap['성별']]);
            const name = cleanStr(row[headerMap['이름']]);

            if (!programName && !name && !idCode) continue;

            const rowNum = i + 1;
            const category = parseCategory(rawCategory, '취업프로그램(한글)', rowNum, result.errors, name);

            if (!idCode) {
              result.errors.push({
                sheet: '취업프로그램(한글)',
                row: rowNum,
                column: '식별코드',
                type: 'missing_id',
                message: `'${name || '이름없음'}' 참여자의 식별코드가 비어 있습니다. 누적 건수에는 포함되나 실제인원 집계에서는 제외됩니다.`,
                name: name || '이름없음'
              });
            }

            result.programs.push({
              sheetType: '취업프로그램',
              programCategory,
              programName,
              category,
              idCode,
              gender,
              name,
              originalCategory: rawCategory,
              rowNum
            });
          } else if (matchedType === 'consultations') {
            const consultationName = cleanStr(row[headerMap['상담명']]);
            const rawCategory = cleanStr(row[headerMap['구분']]);
            const idCode = cleanStr(row[headerMap['식별코드']]);
            const gender = cleanStr(row[headerMap['성별']]);
            const name = cleanStr(row[headerMap['이름']]);

            if (!consultationName && !name && !idCode) continue;

            const rowNum = i + 1;
            const category = parseCategory(rawCategory, '상담(한글)', rowNum, result.errors, name);

            if (!idCode) {
              result.errors.push({
                sheet: '상담(한글)',
                row: rowNum,
                column: '식별코드',
                type: 'missing_id',
                message: `'${name || '이름없음'}' 참여자의 식별코드가 비어 있습니다. 누적 건수에는 포함되나 실제인원 집계에서는 제외됩니다.`,
                name: name || '이름없음'
              });
            }

            result.consultations.push({
              sheetType: '상담',
              consultationName,
              category,
              idCode,
              gender,
              name,
              originalCategory: rawCategory,
              rowNum
            });
          } else if (matchedType === 'matchings') {
            const programName = cleanStr(row[headerMap['프로그램명']]);
            const rawCategory = cleanStr(row[headerMap['구분']]);
            const idCode = cleanStr(row[headerMap['식별코드']]);
            const gender = cleanStr(row[headerMap['성별']]);
            const name = cleanStr(row[headerMap['이름']]);

            if (!programName && !name && !idCode) continue;

            const rowNum = i + 1;
            const category = parseCategory(rawCategory, '기업-청년연계(한글)', rowNum, result.errors, name);

            if (!idCode) {
              result.errors.push({
                sheet: '기업-청년연계(한글)',
                row: rowNum,
                column: '식별코드',
                type: 'missing_id',
                message: `'${name || '이름없음'}' 참여자의 식별코드가 비어 있습니다. 누적 건수에는 포함되나 실제인원 집계에서는 제외됩니다.`,
                name: name || '이름없음'
              });
            }

            result.matchings.push({
              sheetType: '기업-청년연계',
              programName,
              category,
              idCode,
              gender,
              name,
              originalCategory: rawCategory,
              rowNum
            });
          }
        }
      }
    }

    result.sheetsChecked.programs = result.programs.length > 0;
    result.sheetsChecked.consultations = result.consultations.length > 0;
    result.sheetsChecked.matchings = result.matchings.length > 0;

    if (!result.sheetsChecked.programs) result.missingSheets.push('취업프로그램 테이블');
    if (!result.sheetsChecked.consultations) result.missingSheets.push('상담 테이블');
    if (!result.sheetsChecked.matchings) result.missingSheets.push('기업-청년연계 테이블');

    if (result.missingSheets.length > 0) {
      result.isValid = false;
    }

  } catch (error: any) {
    result.isValid = false;
    result.errors.push({
      sheet: '한글파일',
      row: 1,
      column: '파싱',
      type: 'empty_field',
      message: `HWPX 한글 파일 압축해제 및 테이블 추출 도중 오류 발생: ${error.message || error}`,
      name: '오류 발생'
    });
  }

  return result;
}
