import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileSpreadsheet, 
  Target, 
  Download, 
  RotateCcw, 
  Sparkles,
  Info,
  Layers,
  CheckCircle,
  FileDown
} from 'lucide-react';

import UploadZone from './components/UploadZone';
import MetricsCards from './components/MetricsCards';
import TableOne from './components/TableOne';
import TableTwo from './components/TableTwo';
import WarningPanel from './components/WarningPanel';
import DataExplorer from './components/DataExplorer';
import DashboardCharts from './components/DashboardCharts';

import { 
  parseExcelFile, 
  calculateTable1, 
  calculateTable2, 
  generateReportFile, 
  getDemoParsedData 
} from './utils/excelParser';

import { parseHwpxFile } from './utils/hwpParser';

import { 
  ProgramRow, 
  ConsultationRow, 
  MatchingRow, 
  ValidationError 
} from './types';

export default function App() {
  const [targetCount, setTargetCount] = useState<number>(300);
  const [targetPeopleCount, setTargetPeopleCount] = useState<number>(200);
  const [fileName, setFileName] = useState<string | null>(null);
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRow[]>([]);
  const [matchings, setMatchings] = useState<MatchingRow[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [uploadErrorMsg, setUploadErrorMsg] = useState<string | null>(null);
  
  // Track whether we have successfully loaded data (user upload or demo)
  const isDataLoaded = useMemo(() => {
    return programs.length > 0 || consultations.length > 0 || matchings.length > 0;
  }, [programs, consultations, matchings]);

  // Compute Table 1 and Table 2 dynamically when data or targetCount updates
  const table1Data = useMemo(() => {
    return calculateTable1(programs, consultations, matchings);
  }, [programs, consultations, matchings]);

  const table2Data = useMemo(() => {
    return calculateTable2(programs, consultations, matchings, targetCount);
  }, [programs, consultations, matchings, targetCount]);

  // Handle Target Count input changes safely
  const handleTargetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (isNaN(val) || val < 1) {
      setTargetCount(0);
    } else {
      setTargetCount(val);
    }
  };

  // Handle Target People input changes safely
  const handleTargetPeopleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (isNaN(val) || val < 1) {
      setTargetPeopleCount(0);
    } else {
      setTargetPeopleCount(val);
    }
  };

  // Process raw Excel or HWPX workbook buffer
  const handleFileParsed = async (arrayBuffer: ArrayBuffer, uploadedName: string) => {
    try {
      setUploadErrorMsg(null);
      const ext = uploadedName.split('.').pop()?.toLowerCase();

      if (ext === 'hwp') {
        setUploadErrorMsg(
          `한글(HWP) 파일은 바이너리 형식이어서 직접 읽을 수 없습니다.\n아래아한글 프로그램에서 [다른 이름으로 저장]을 누른 뒤 'HWPX 문서(*.hwpx)' 형식으로 저장한 후 업로드해 주세요! HWPX 파일은 자동으로 테이블을 추출하여 엑셀과 동일하게 분석해 드립니다. 💡`
        );
        return;
      }

      let parsed;
      if (ext === 'hwpx') {
        parsed = await parseHwpxFile(arrayBuffer);
      } else {
        parsed = parseExcelFile(arrayBuffer);
      }
      
      if (!parsed.isValid) {
        // Build readable error message
        let msg = '';
        if (parsed.missingSheets.length > 0) {
          msg += `필수 대상 정보(시트/테이블)가 누락되었습니다: ${parsed.missingSheets.map(s => `'${s}'`).join(', ')}\n`;
        }
        const colErrors = parsed.errors.filter(e => e.type === 'empty_field');
        if (colErrors.length > 0) {
          colErrors.forEach(err => {
            msg += `• [${err.sheet}] ${err.message}\n`;
          });
        }
        setUploadErrorMsg(msg || '파일 형식이 올바르지 않거나 분석에 실패했습니다.');
        return;
      }

      setPrograms(parsed.programs);
      setConsultations(parsed.consultations);
      setMatchings(parsed.matchings);
      setValidationErrors(parsed.errors);
      setFileName(uploadedName);
    } catch (err: any) {
      setUploadErrorMsg('파일 파싱 도중 예기치 못한 오류가 발생했습니다. 올바른 문서 형식인지 확인해 주세요.');
      console.error(err);
    }
  };

  // Load preset rich demo dataset
  const handleLoadDemo = () => {
    const demo = getDemoParsedData();
    setPrograms(demo.programs);
    setConsultations(demo.consultations);
    setMatchings(demo.matchings);
    setValidationErrors(demo.errors);
    setFileName('데모_로우데이터_통합본.xlsx');
    setUploadErrorMsg(null);
  };

  // Reset state to empty
  const handleReset = () => {
    setFileName(null);
    setPrograms([]);
    setConsultations([]);
    setMatchings([]);
    setValidationErrors([]);
    setUploadErrorMsg(null);
  };

  // Export results report back to Excel
  const handleExportReport = () => {
    if (!isDataLoaded) return;
    generateReportFile(table1Data, table2Data, targetCount, targetPeopleCount);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans antialiased">
      <div className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Header section with brand element and description */}
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                MVP Release
              </span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                v1.0.0
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold font-display tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-7 h-7 text-emerald-600 dark:text-emerald-500" />
              로우 데이터 통합 집계 및 목표 관리 도구
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 max-w-2xl leading-relaxed">
              분산된 3개 실무 시트(상담, 취업프로그램, 기업-청년연계)를 통합하고, 고유 식별코드로 실제인원을 계산하며 목표 건수 대비 누적 달성률을 즉각 산출합니다.
            </p>
          </div>
          
          <div className="text-right text-xs text-slate-400 dark:text-slate-500 font-mono hidden md:block">
            <span>Local Time: 2026-06-29</span>
          </div>
        </header>

        {/* Core Inputs Zone */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 items-start">
          
          {/* Goal setting input card */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs h-full">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">사업 목표치 설정</h2>
            </div>
            
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-normal">
              금년도 사업 목표 실제인원(명)과 누적 건수(건)를 설정하세요. 실시간으로 목표 달성률이 계산됩니다.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  목표 실제인원 (중복제외)
                </label>
                <div className="relative">
                  <input
                    id="target-people-input"
                    type="number"
                    min="1"
                    placeholder="예: 200"
                    value={targetPeopleCount === 0 ? '' : targetPeopleCount}
                    onChange={handleTargetPeopleChange}
                    className="w-full pl-3 pr-12 py-2.5 text-sm font-bold font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                  <span className="absolute right-3.5 top-3 text-xs font-semibold text-slate-400 dark:text-slate-500">
                    명
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                  목표 누적건수 (중복포함)
                </label>
                <div className="relative">
                  <input
                    id="target-count-input"
                    type="number"
                    min="1"
                    placeholder="예: 300"
                    value={targetCount === 0 ? '' : targetCount}
                    onChange={handleTargetChange}
                    className="w-full pl-3 pr-12 py-2.5 text-sm font-bold font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100"
                  />
                  <span className="absolute right-3.5 top-3 text-xs font-semibold text-slate-400 dark:text-slate-500">
                    건
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/40 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>실제인원은 고유 식별코드를 기준으로 중복 제거된 실인원이며, 누적건수는 전체 수기 목록의 행 수입니다.</span>
            </div>
          </div>

          {/* Upload file card */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs h-full">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">엑셀 파일 등록 (3개 시트 통합본)</h2>
              </div>
              {isDataLoaded && (
                <button
                  id="btn-reset"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  초기화
                </button>
              )}
            </div>

            <UploadZone 
              onFileParsed={handleFileParsed} 
              onLoadDemo={handleLoadDemo} 
              fileName={fileName} 
              errorMsg={uploadErrorMsg} 
            />
          </div>

        </div>

        {/* Dashboard Aggregation Output area */}
        <AnimatePresence mode="wait">
          {!isDataLoaded ? (
            <motion.div 
              key="empty-state"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full flex flex-col items-center justify-center py-16 px-4 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900/20 text-center"
            >
              <FileSpreadsheet className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">집계 대기 중</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                엑셀 파일을 업로드 영역에 드래그 앤 드롭하거나 '데모 데이터 채우기'를 선택하면 분석 보고서가 렌더링됩니다.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="results-dashboard"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-6"
            >
              {/* Dynamic Header actions when data is loaded */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      정상적으로 연산이 완료되었습니다
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      기준 파일: {fileName}
                    </p>
                  </div>
                </div>

                <button
                  id="btn-export-results"
                  onClick={handleExportReport}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg text-white bg-emerald-600 dark:bg-emerald-500 hover:bg-emerald-700 dark:hover:bg-emerald-600 transition shadow-sm cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  결과 표 엑셀로 저장 (.xlsx)
                </button>
              </div>

              {/* Summary Widgets */}
              <MetricsCards 
                table1={table1Data} 
                table2={table2Data} 
                targetCount={targetCount} 
                targetPeopleCount={targetPeopleCount}
                totalStudentCount={5000}
              />

              {/* Warning diagnostics */}
              <WarningPanel errors={validationErrors} />

              {/* Interactive Charts Dashboard */}
              <DashboardCharts 
                table1={table1Data} 
                table2={table2Data} 
              />

              {/* Analysis Tables Grid (Table 1 and Table 2 side by side on desktop) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <TableOne data={table1Data} />
                <TableTwo data={table2Data} targetCount={targetCount} totalUnique={table1Data.totalUnique} localYouthCount={table1Data.localYouthCount} localYouthMale={table1Data.localYouthGender.male} localYouthFemale={table1Data.localYouthGender.female} />
              </div>

              {/* Detailed Data records searcher */}
              <DataExplorer 
                programs={programs} 
                consultations={consultations} 
                matchings={matchings} 
              />
              
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
