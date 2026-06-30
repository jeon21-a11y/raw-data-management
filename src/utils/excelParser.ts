import * as XLSX from 'xlsx';
import {
  ParsedDataResult,
  ProgramRow,
  ConsultationRow,
  MatchingRow,
  CategoryType,
  ValidationError,
  Table1Data,
  Table2Data,
  CategoryBreakdown,
  RawRow,
  GenderBreakdown
} from '../types';

// Helper to normalize string (trim and remove extra whitespace)
function cleanStr(val: any): string {
  if (val === undefined || val === null) return '';
  return String(val).trim();
}

// Search for a header row in a 2D sheet array
function findHeaderRowIndex(rows: any[][], requiredHeaders: string[]): number {
  for (let i = 0; i < Math.min(rows.length, 15); i++) {
    const row = rows[i];
    if (!row || !Array.isArray(row)) continue;
    
    // Count how many required headers are in this row
    const normalizedRowCells = row.map(cell => cleanStr(cell).replace(/\s+/g, ''));
    let matches = 0;
    
    for (const req of requiredHeaders) {
      const normalizedReq = req.replace(/\s+/g, '');
      if (normalizedRowCells.some(cell => cell.includes(normalizedReq) || normalizedReq.includes(cell))) {
        matches++;
      }
    }
    
    // If at least 3 required headers match, consider this the header row
    if (matches >= Math.min(requiredHeaders.length, 3)) {
      return i;
    }
  }
  return 0; // fallback to first row
}

// Parse custom categories safely
function parseCategory(val: string, sheetName: string, rowNum: number, errors: ValidationError[], name: string): CategoryType {
  const norm = val.replace(/\s+/g, '');
  if (norm === '재학생') return '재학생';
  if (norm === '지역청년') return '지역청년';
  if (norm === '졸업생') return '졸업생';
  
  // Categorize as '기타' if undefined or misspelled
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

export function parseExcelFile(arrayBuffer: ArrayBuffer): ParsedDataResult {
  const workbook = XLSX.read(new Uint8Array(arrayBuffer), { type: 'array' });
  const sheetNames = workbook.SheetNames;
  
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

  // 1. Identify which sheets are present (by checking trimmed and lowercase names)
  const normalizedSheets: Record<string, string> = {};
  sheetNames.forEach(name => {
    const norm = name.trim().replace(/\s+/g, '');
    normalizedSheets[norm] = name;
  });

  const PROGRAM_SHEET_KEY = '취업프로그램';
  const CONSULTATION_SHEET_KEY = '상담';
  const MATCHING_SHEET_KEY = '기업-청년연계';

  const actualProgramSheet = normalizedSheets[PROGRAM_SHEET_KEY];
  const actualConsultationSheet = normalizedSheets[CONSULTATION_SHEET_KEY];
  const actualMatchingSheet = normalizedSheets[MATCHING_SHEET_KEY];

  result.sheetsChecked.programs = !!actualProgramSheet;
  result.sheetsChecked.consultations = !!actualConsultationSheet;
  result.sheetsChecked.matchings = !!actualMatchingSheet;

  if (!actualProgramSheet) result.missingSheets.push('취업프로그램');
  if (!actualConsultationSheet) result.missingSheets.push('상담');
  if (!actualMatchingSheet) result.missingSheets.push('기업-청년연계');

  if (result.missingSheets.length > 0) {
    result.isValid = false;
    return result;
  }

  // Helper to map index positions from headers
  function getHeaderMap(headerRow: any[], required: string[]): Record<string, number> {
    const map: Record<string, number> = {};
    required.forEach(req => {
      const normReq = req.replace(/\s+/g, '');
      const idx = headerRow.findIndex(cell => {
        const cellStr = cleanStr(cell).replace(/\s+/g, '');
        return cellStr.includes(normReq) || normReq.includes(cellStr);
      });
      map[req] = idx;
    });
    return map;
  }

  // --- Sheet 1: 취업프로그램 ---
  const progSheet = workbook.Sheets[actualProgramSheet];
  const progData: any[][] = XLSX.utils.sheet_to_json(progSheet, { header: 1 });
  const progRequired = ['프로그램 구분', '프로그램명', '구분', '식별코드', '성별', '이름'];
  const progHeaderIdx = findHeaderRowIndex(progData, progRequired);
  const progHeaders = progData[progHeaderIdx] || [];
  const progMap = getHeaderMap(progHeaders, progRequired);

  // Validate columns for programs
  const missingProgCols = progRequired.filter(col => progMap[col] === -1);
  if (missingProgCols.length > 0) {
    result.errors.push({
      sheet: '취업프로그램',
      row: progHeaderIdx + 1,
      column: '헤더 전체',
      type: 'empty_field',
      message: `필수 열이 누락되었습니다: ${missingProgCols.join(', ')}`,
      name: '헤더 검증'
    });
    result.isValid = false;
  } else {
    for (let i = progHeaderIdx + 1; i < progData.length; i++) {
      const row = progData[i];
      if (!row || row.length === 0) continue;
      
      // Check if row has any non-empty cells
      const hasContent = row.some(cell => cleanStr(cell) !== '');
      if (!hasContent) continue;

      const programCategory = cleanStr(row[progMap['프로그램 구분']]);
      const programName = cleanStr(row[progMap['프로그램명']]);
      const rawCategory = cleanStr(row[progMap['구분']]);
      const idCode = cleanStr(row[progMap['식별코드']]);
      const gender = cleanStr(row[progMap['성별']]);
      const name = cleanStr(row[progMap['이름']]);

      // If all critical fields are empty, skip row
      if (!programName && !name && !idCode) continue;

      const rowNum = i + 1;
      const category = parseCategory(rawCategory, '취업프로그램', rowNum, result.errors, name);

      if (!idCode) {
        result.errors.push({
          sheet: '취업프로그램',
          row: rowNum,
          column: '식별코드',
          type: 'missing_id',
          message: `'${name || '이름없음'}' 참여자의 식별코드가 비어 있습니다. 누적 건수에는 포함되나 실인원 집계에서는 제외됩니다.`,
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
    }
  }

  // --- Sheet 2: 상담 ---
  const consSheet = workbook.Sheets[actualConsultationSheet];
  const consData: any[][] = XLSX.utils.sheet_to_json(consSheet, { header: 1 });
  const consRequired = ['상담명', '구분', '식별코드', '성별', '이름'];
  const consHeaderIdx = findHeaderRowIndex(consData, consRequired);
  const consHeaders = consData[consHeaderIdx] || [];
  const consMap = getHeaderMap(consHeaders, consRequired);

  // Validate columns for consultations
  const missingConsCols = consRequired.filter(col => consMap[col] === -1);
  if (missingConsCols.length > 0) {
    result.errors.push({
      sheet: '상담',
      row: consHeaderIdx + 1,
      column: '헤더 전체',
      type: 'empty_field',
      message: `필수 열이 누락되었습니다: ${missingConsCols.join(', ')}`,
      name: '헤더 검증'
    });
    result.isValid = false;
  } else {
    for (let i = consHeaderIdx + 1; i < consData.length; i++) {
      const row = consData[i];
      if (!row || row.length === 0) continue;

      const hasContent = row.some(cell => cleanStr(cell) !== '');
      if (!hasContent) continue;

      const consultationName = cleanStr(row[consMap['상담명']]);
      const rawCategory = cleanStr(row[consMap['구분']]);
      const idCode = cleanStr(row[consMap['식별코드']]);
      const gender = cleanStr(row[consMap['성별']]);
      const name = cleanStr(row[consMap['이름']]);

      if (!consultationName && !name && !idCode) continue;

      const rowNum = i + 1;
      const category = parseCategory(rawCategory, '상담', rowNum, result.errors, name);

      if (!idCode) {
        result.errors.push({
          sheet: '상담',
          row: rowNum,
          column: '식별코드',
          type: 'missing_id',
          message: `'${name || '이름없음'}' 참여자의 식별코드가 비어 있습니다. 누적 건수에는 포함되나 실인원 집계에서는 제외됩니다.`,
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
    }
  }

  // --- Sheet 3: 기업-청년연계 ---
  const matchSheet = workbook.Sheets[actualMatchingSheet];
  const matchData: any[][] = XLSX.utils.sheet_to_json(matchSheet, { header: 1 });
  const matchRequired = ['프로그램명', '구분', '식별코드', '성별', '이름'];
  const matchHeaderIdx = findHeaderRowIndex(matchData, matchRequired);
  const matchHeaders = matchData[matchHeaderIdx] || [];
  const matchMap = getHeaderMap(matchHeaders, matchRequired);

  // Validate columns for matchings
  const missingMatchCols = matchRequired.filter(col => matchMap[col] === -1);
  if (missingMatchCols.length > 0) {
    result.errors.push({
      sheet: '기업-청년연계',
      row: matchHeaderIdx + 1,
      column: '헤더 전체',
      type: 'empty_field',
      message: `필수 열이 누락되었습니다: ${missingMatchCols.join(', ')}`,
      name: '헤더 검증'
    });
    result.isValid = false;
  } else {
    for (let i = matchHeaderIdx + 1; i < matchData.length; i++) {
      const row = matchData[i];
      if (!row || row.length === 0) continue;

      const hasContent = row.some(cell => cleanStr(cell) !== '');
      if (!hasContent) continue;

      const programName = cleanStr(row[matchMap['프로그램명']]);
      const rawCategory = cleanStr(row[matchMap['구분']]);
      const idCode = cleanStr(row[matchMap['식별코드']]);
      const gender = cleanStr(row[matchMap['성별']]);
      const name = cleanStr(row[matchMap['이름']]);

      if (!programName && !name && !idCode) continue;

      const rowNum = i + 1;
      const category = parseCategory(rawCategory, '기업-청년연계', rowNum, result.errors, name);

      if (!idCode) {
        result.errors.push({
          sheet: '기업-청년연계',
          row: rowNum,
          column: '식별코드',
          type: 'missing_id',
          message: `'${name || '이름없음'}' 참여자의 식별코드가 비어 있습니다. 누적 건수에는 포함되나 실인원 집계에서는 제외됩니다.`,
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

  return result;
}

// Map category to a priority number for deduplication resolving
// '재학생' > '지역청년' > '졸업생' > '기타'
const categoryPriority: Record<CategoryType, number> = {
  '재학생': 4,
  '지역청년': 3,
  '졸업생': 2,
  '기타': 1
};

export function calculateTable1(
  programs: ProgramRow[],
  consultations: ConsultationRow[],
  matchings: MatchingRow[]
): Table1Data {
  const allRows: RawRow[] = [...programs, ...consultations, ...matchings];
  
  // Group by idCode, excluding rows with empty/missing idCode
  const peopleMap: Record<string, { category: CategoryType; name: string; idCode: string; gender: string }> = {};

  allRows.forEach(row => {
    if (!row.idCode) return; // skip rows without idCode

    const existing = peopleMap[row.idCode];
    if (!existing) {
      peopleMap[row.idCode] = {
        category: row.category,
        name: row.name,
        idCode: row.idCode,
        gender: row.gender
      };
    } else {
      // Resolve priority if same person has conflicting categories
      const currentPriority = categoryPriority[row.category];
      const existingPriority = categoryPriority[existing.category];
      if (currentPriority > existingPriority) {
        existing.category = row.category;
      }
      // If original didn't have name, fill it
      if (!existing.name && row.name) {
        existing.name = row.name;
      }
    }
  });

  const uniquePeople = Object.values(peopleMap);
  const totalUnique = uniquePeople.length;

  let studentCount = 0;
  let graduateCount = 0;
  let localYouthCount = 0;
  let otherCount = 0;

  const totalGender = { male: 0, female: 0, unknown: 0 };
  const studentGender = { male: 0, female: 0, unknown: 0 };
  const graduateGender = { male: 0, female: 0, unknown: 0 };
  const localYouthGender = { male: 0, female: 0, unknown: 0 };
  const otherGender = { male: 0, female: 0, unknown: 0 };

  function countGender(gender: string, target: { male: number; female: number; unknown: number }) {
    const g = gender?.trim();
    if (g === '남') target.male++;
    else if (g === '여') target.female++;
    else target.unknown++;
  }

  uniquePeople.forEach(person => {
    if (person.category === '재학생') { studentCount++; countGender(person.gender, studentGender); }
    else if (person.category === '졸업생') { graduateCount++; countGender(person.gender, graduateGender); }
    else if (person.category === '지역청년') { localYouthCount++; countGender(person.gender, localYouthGender); }
    else { otherCount++; countGender(person.gender, otherGender); }

    countGender(person.gender, totalGender);
  });

  const localYouthRatio = totalUnique > 0 
    ? Math.round((localYouthCount / totalUnique) * 100 * 10) / 10 
    : 0;

  return {
    totalUnique,
    studentCount,
    graduateCount,
    localYouthCount,
    otherCount,
    localYouthRatio,
    totalGender,
    studentGender,
    graduateGender,
    localYouthGender,
    otherGender
  };
}

export function calculateTable2(
  programs: ProgramRow[],
  consultations: ConsultationRow[],
  matchings: MatchingRow[],
  targetCount: number
): Table2Data {
  // Helper to get breakdown for a sheet
  function getBreakdown(rows: RawRow[]): CategoryBreakdown {
    let student = 0;
    let graduate = 0;
    let localYouth = 0;
    let other = 0;
    let studentMale = 0, studentFemale = 0;
    let graduateMale = 0, graduateFemale = 0;
    let localYouthMale = 0, localYouthFemale = 0;
    let otherMale = 0, otherFemale = 0;

    rows.forEach(r => {
      const g = r.gender?.trim();
      const isMale = g === '남';
      const isFemale = g === '여';

      if (r.category === '재학생') { student++; if (isMale) studentMale++; else if (isFemale) studentFemale++; }
      else if (r.category === '졸업생') { graduate++; if (isMale) graduateMale++; else if (isFemale) graduateFemale++; }
      else if (r.category === '지역청년') { localYouth++; if (isMale) localYouthMale++; else if (isFemale) localYouthFemale++; }
      else { other++; if (isMale) otherMale++; else if (isFemale) otherFemale++; }
    });

    return {
      student, graduate, localYouth, other, total: rows.length,
      studentMale, studentFemale,
      graduateMale, graduateFemale,
      localYouthMale, localYouthFemale,
      otherMale, otherFemale
    };
  }

  const progBreakdown = getBreakdown(programs);
  const consBreakdown = getBreakdown(consultations);
  const matchBreakdown = getBreakdown(matchings);

  // Group consultations by consultationName
  const consultationByName: Record<string, number> = {};
  consultations.forEach(c => {
    const name = c.consultationName || '(미분류)';
    consultationByName[name] = (consultationByName[name] || 0) + 1;
  });

  const totalCumulative = progBreakdown.total + consBreakdown.total + matchBreakdown.total;
  
  const achievementRatio = targetCount > 0 
    ? Math.round((totalCumulative / targetCount) * 100 * 10) / 10 
    : 0;

  return {
    totalCumulative,
    achievementRatio,
    consultation: consBreakdown,
    program: progBreakdown,
    matching: matchBreakdown,
    consultationByName
  };
}

// Generate template workbook in browser
export function generateTemplateFile(): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: 취업프로그램
  const progCols = ['프로그램 구분', '프로그램명', '구분', '식별코드', '성별', '이름'];
  const progRows = [
    progCols,
    ['대분류A', 'NCS기반 직무 능력 향상 특강', '재학생', '20230001', '남', '김철수'],
    ['대분류B', 'AI 역량 면접 대비 캠프', '지역청년', '19970512', '여', '이영희'],
    ['대분류A', '취업 멘토링 데이', '졸업생', '20191234', '남', '박정호'],
    ['대분류B', 'AI 역량 면접 대비 캠프', '재학생', '20230001', '남', '김철수'], // duplicate id code
    ['대분류C', '스피치 트레이닝 프로그램', '재학생', '', '여', '정다은'], // missing id code
    ['대분류C', '직무 모의 면접 코칭', '지역청년', '19980721', '남', '강태우'],
  ];
  const wsProg = XLSX.utils.aoa_to_sheet(progRows);
  XLSX.utils.book_append_sheet(wb, wsProg, '취업프로그램');

  // Sheet 2: 상담
  const consCols = ['상담명', '구분', '식별코드', '성별', '이름'];
  const consRows = [
    consCols,
    ['워크넷 상담', '재학생', '20230001', '남', '김철수'], // same person
    ['컨설턴트 집중상담', '지역청년', '19970512', '여', '이영희'], // same person
    ['교수 1:1 진로지도', '재학생', '20220987', '여', '최윤서'],
    ['컨설턴트 집중상담', '졸업생', '20201155', '남', '한상우'],
    ['워크넷 상담', '잘못된구분값', '19991201', '여', '윤지민'], // invalid category
    ['교수 1:1 진로지도', '지역청년', '19961122', '남', '황민우'],
  ];
  const wsCons = XLSX.utils.aoa_to_sheet(consRows);
  XLSX.utils.book_append_sheet(wb, wsCons, '상담');

  // Sheet 3: 기업-청년연계
  const matchCols = ['프로그램명', '구분', '식별코드', '성별', '이름'];
  const matchRows = [
    matchCols,
    ['우수 기업 탐방 프로그램', '재학생', '20230001', '남', '김철수'],
    ['청년 채용 연계 인턴십', '지역청년', '19970512', '여', '이영희'],
    ['유망 스타트업 매칭 데이', '지역청년', '19980721', '남', '강태우'],
    ['청년 채용 연계 인턴십', '졸업생', '20191234', '남', '박정호'],
  ];
  const wsMatch = XLSX.utils.aoa_to_sheet(matchRows);
  XLSX.utils.book_append_sheet(wb, wsMatch, '기업-청년연계');

  XLSX.writeFile(wb, '로우데이터_통합집계_템플릿.xlsx');
}

// Generate compiled report download in browser
export function generateReportFile(
  table1: Table1Data,
  table2: Table2Data,
  targetCount: number,
  targetPeopleCount: number
): void {
  const wb = XLSX.utils.book_new();

  const peopleAchievementRatio = targetPeopleCount > 0 
    ? Math.round((table1.totalUnique / targetPeopleCount) * 100 * 10) / 10 
    : 0;

  function genderRows(label: string, g: GenderBreakdown): (string | number)[][] {
    return [
      [`  ${label} 남성`, g.male],
      [`  ${label} 여성`, g.female],
      ...(g.unknown > 0 ? [[`  ${label} 미상`, g.unknown] as (string | number)[]] : []),
    ];
  }

  // Create summary data
  const s1 = [
    ['[표 1] 전체 참여자 수 (중복 제거 실인원)'],
    ['목표 실제인원:', `${targetPeopleCount} 명`],
    ['인원 달성률:', `${peopleAchievementRatio}%`],
    [],
    ['항목', '전체 누적 값 (명)'],
    ['전체참여자수', table1.totalUnique],
    ...genderRows('전체', table1.totalGender),
    ['재학생수', table1.studentCount],
    ...genderRows('재학생', table1.studentGender),
    ['졸업생수', table1.graduateCount],
    ...genderRows('졸업생', table1.graduateGender),
    ['지역청년수', table1.localYouthCount],
    ...genderRows('지역청년', table1.localYouthGender),
    ...(table1.otherCount > 0 ? [
      ['기타수', table1.otherCount],
      ...genderRows('기타', table1.otherGender),
    ] : []),
    ['지역청년 비율', `${table1.localYouthRatio}%`],
  ];

  function sheetGenderExcel(label: string, b: { studentMale?: number; studentFemale?: number; graduateMale?: number; graduateFemale?: number; localYouthMale?: number; localYouthFemale?: number; otherMale?: number; otherFemale?: number }): (string | number)[][] {
    const male = (b.studentMale ?? 0) + (b.graduateMale ?? 0) + (b.localYouthMale ?? 0) + (b.otherMale ?? 0);
    const female = (b.studentFemale ?? 0) + (b.graduateFemale ?? 0) + (b.localYouthFemale ?? 0) + (b.otherFemale ?? 0);
    const r: (string | number)[][] = [[`  ${label} 계`, '', `남성 ${male}건, 여성 ${female}건`]];
    return r;
  }

  const s2 = [
    ['[표 2] 전체 건수 및 목표 달성률 (중복 포함 총 건수)'],
    ['목표 건수:', `${targetCount} 건`],
    ['참여자수 (중복제거):', `${table1.totalUnique} 명`],
    [],
    ['구분', '누적 건수', '비율/기타'],
    ['계 (Grand Total)', `${table2.totalCumulative} 건`, `목표 대비 달성률: ${table2.achievementRatio}%`],
    [],
    ...sheetGenderExcel('취업상담', table2.consultation),
    ['취업상담 소계', `${table2.consultation.total} 건`, ''],
    ...(table2.consultationByName ? Object.entries(table2.consultationByName).map(([name, count]) => [`   ${name}`, `${count} 건`, ''] as (string | number)[]) : []),
    [' - 재학생', `${table2.consultation.student} 건`, ''],
    [' - 졸업생', `${table2.consultation.graduate} 건`, ''],
    [' - 지역청년', `${table2.consultation.localYouth} 건`, ''],
    [' - 기타', `${table2.consultation.other} 건`, ''],
    [],
    ...sheetGenderExcel('취업지원프로그램', table2.program),
    ['취업지원프로그램 소계', `${table2.program.total} 건`, ''],
    [' - 재학생', `${table2.program.student} 건`, ''],
    [' - 졸업생', `${table2.program.graduate} 건`, ''],
    [' - 지역청년', `${table2.program.localYouth} 건`, ''],
    [' - 기타', `${table2.program.other} 건`, ''],
    [],
    ...sheetGenderExcel('기업발굴 매칭', table2.matching),
    ['기업발굴 매칭 소계', `${table2.matching.total} 건`, ''],
    [' - 재학생', `${table2.matching.student} 건`, ''],
    [' - 졸업생', `${table2.matching.graduate} 건`, ''],
    [' - 지역청년', `${table2.matching.localYouth} 건`, ''],
    [' - 기타', `${table2.matching.other} 건`, ''],
  ];

  const ws1 = XLSX.utils.aoa_to_sheet(s1);
  const ws2 = XLSX.utils.aoa_to_sheet(s2);

  XLSX.utils.book_append_sheet(wb, ws1, '실인원 집계(표1)');
  XLSX.utils.book_append_sheet(wb, ws2, '건수 및 달성률 집계(표2)');

  XLSX.writeFile(wb, '로우데이터_통합집계_분석결과.xlsx');
}

// Generate high quality demo data for client-side loading
export function getDemoParsedData(): {
  programs: ProgramRow[];
  consultations: ConsultationRow[];
  matchings: MatchingRow[];
  errors: ValidationError[];
} {
  const errors: ValidationError[] = [
    {
      sheet: '취업프로그램',
      row: 6,
      column: '식별코드',
      type: 'missing_id',
      message: `'정다은' 참여자의 식별코드가 비어 있습니다. 누적 건수에는 포함되나 실인원 집계에서는 제외됩니다.`,
      name: '정다은'
    },
    {
      sheet: '상담',
      row: 6,
      column: '구분',
      type: 'invalid_category',
      message: `'잘못된구분값'은 정의되지 않은 구분값입니다. '기타'로 분류되었습니다.`,
      name: '윤지민'
    }
  ];

  const programs: ProgramRow[] = [
    { sheetType: '취업프로그램', programCategory: '대분류A', programName: 'NCS기반 직무 능력 향상 특강', category: '재학생', idCode: '20230001', gender: '남', name: '김철수', originalCategory: '재학생', rowNum: 2 },
    { sheetType: '취업프로그램', programCategory: '대분류B', programName: 'AI 역량 면접 대비 캠프', category: '지역청년', idCode: '19970512', gender: '여', name: '이영희', originalCategory: '지역청년', rowNum: 3 },
    { sheetType: '취업프로그램', programCategory: '대분류A', programName: '취업 멘토링 데이', category: '졸업생', idCode: '20191234', gender: '남', name: '박정호', originalCategory: '졸업생', rowNum: 4 },
    { sheetType: '취업프로그램', programCategory: '대분류B', programName: 'AI 역량 면접 대비 캠프', category: '재학생', idCode: '20230001', gender: '남', name: '김철수', originalCategory: '재학생', rowNum: 5 },
    { sheetType: '취업프로그램', programCategory: '대분류C', programName: '스피치 트레이닝 프로그램', category: '재학생', idCode: '', gender: '여', name: '정다은', originalCategory: '', rowNum: 6 },
    { sheetType: '취업프로그램', programCategory: '대분류C', programName: '직무 모의 면접 코칭', category: '지역청년', idCode: '19980721', gender: '남', name: '강태우', originalCategory: '지역청년', rowNum: 7 },
    { sheetType: '취업프로그램', programCategory: '대분류A', programName: 'NCS기반 직무 능력 향상 특강', category: '재학생', idCode: '20230009', gender: '여', name: '오미나', originalCategory: '재학생', rowNum: 8 },
    { sheetType: '취업프로그램', programCategory: '대분류B', programName: 'IT 대기업 취업 박람회', category: '졸업생', idCode: '20181515', gender: '남', name: '최형준', originalCategory: '졸업생', rowNum: 9 },
    { sheetType: '취업프로그램', programCategory: '대분류C', programName: '자기소개서 마스터 클래스', category: '지역청년', idCode: '19991212', gender: '여', name: '박소현', originalCategory: '지역청년', rowNum: 10 },
  ];

  const consultations: ConsultationRow[] = [
    { sheetType: '상담', consultationName: '워크넷 상담', category: '재학생', idCode: '20230001', gender: '남', name: '김철수', originalCategory: '재학생', rowNum: 2 },
    { sheetType: '상담', consultationName: '컨설턴트 집중상담', category: '지역청년', idCode: '19970512', gender: '여', name: '이영희', originalCategory: '지역청년', rowNum: 3 },
    { sheetType: '상담', consultationName: '교수 1:1 진로지도', category: '재학생', idCode: '20220987', gender: '여', name: '최윤서', originalCategory: '재학생', rowNum: 4 },
    { sheetType: '상담', consultationName: '컨설턴트 집중상담', category: '졸업생', idCode: '20201155', gender: '남', name: '한상우', originalCategory: '졸업생', rowNum: 5 },
    { sheetType: '상담', consultationName: '워크넷 상담', category: '기타', idCode: '19991201', gender: '여', name: '윤지민', originalCategory: '잘못된구분값', rowNum: 6 },
    { sheetType: '상담', consultationName: '교수 1:1 진로지도', category: '지역청년', idCode: '19961122', gender: '남', name: '황민우', originalCategory: '지역청년', rowNum: 7 },
    { sheetType: '상담', consultationName: '워크넷 상담', category: '재학생', idCode: '20230009', gender: '여', name: '오미나', originalCategory: '재학생', rowNum: 8 },
    { sheetType: '상담', consultationName: '컨설턴트 집중상담', category: '지역청년', idCode: '19991212', gender: '여', name: '박소현', originalCategory: '지역청년', rowNum: 9 },
  ];

  const matchings: MatchingRow[] = [
    { sheetType: '기업-청년연계', programName: '우수 기업 탐방 프로그램', category: '재학생', idCode: '20230001', gender: '남', name: '김철수', originalCategory: '재학생', rowNum: 2 },
    { sheetType: '기업-청년연계', programName: '청년 채용 연계 인턴십', category: '지역청년', idCode: '19970512', gender: '여', name: '이영희', originalCategory: '지역청년', rowNum: 3 },
    { sheetType: '기업-청년연계', programName: '유망 스타트업 매칭 데이', category: '지역청년', idCode: '19980721', gender: '남', name: '강태우', originalCategory: '지역청년', rowNum: 4 },
    { sheetType: '기업-청년연계', programName: '청년 채용 연계 인턴십', category: '졸업생', idCode: '20191234', gender: '남', name: '박정호', originalCategory: '졸업생', rowNum: 5 },
    { sheetType: '기업-청년연계', programName: '강소기업 직무 매칭 프로그램', category: '지역청년', idCode: '19961122', gender: '남', name: '황민우', originalCategory: '지역청년', rowNum: 6 },
    { sheetType: '기업-청년연계', programName: '우수 기업 탐방 프로그램', category: '재학생', idCode: '20230009', gender: '여', name: '오미나', originalCategory: '재학생', rowNum: 7 },
    { sheetType: '기업-청년연계', programName: '유망 스타트업 매칭 데이', category: '졸업생', idCode: '20181515', gender: '남', name: '최형준', originalCategory: '졸업생', rowNum: 8 },
  ];

  return { programs, consultations, matchings, errors };
}
