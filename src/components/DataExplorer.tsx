import { useState } from 'react';
import { Search, SlidersHorizontal, Table, ChevronRight } from 'lucide-react';
import { ProgramRow, ConsultationRow, MatchingRow, RawRow, CategoryType } from '../types';

interface DataExplorerProps {
  programs: ProgramRow[];
  consultations: ConsultationRow[];
  matchings: MatchingRow[];
}

export default function DataExplorer({ programs, consultations, matchings }: DataExplorerProps) {
  const [activeTab, setActiveTab] = useState<'programs' | 'consultations' | 'matchings'>('programs');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryType | 'all'>('all');

  // Rows of active sheet
  const activeRows: RawRow[] = 
    activeTab === 'programs' 
      ? programs 
      : activeTab === 'consultations' 
        ? consultations 
        : matchings;

  // Filter rows
  const filteredRows = activeRows.filter(row => {
    // Search query matching
    const nameMatch = row.name.toLowerCase().includes(searchQuery.toLowerCase());
    const idMatch = row.idCode.toLowerCase().includes(searchQuery.toLowerCase());
    
    let detailMatch = false;
    if (row.sheetType === '취업프로그램') {
      detailMatch = row.programName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    row.programCategory.toLowerCase().includes(searchQuery.toLowerCase());
    } else if (row.sheetType === '상담') {
      detailMatch = row.consultationName.toLowerCase().includes(searchQuery.toLowerCase());
    } else if (row.sheetType === '기업-청년연계') {
      detailMatch = row.programName.toLowerCase().includes(searchQuery.toLowerCase());
    }

    const matchesSearch = nameMatch || idMatch || detailMatch;

    // Category matching
    const matchesCategory = categoryFilter === 'all' || row.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-full bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs overflow-hidden">
      {/* Header and Tabs */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-700/60 bg-slate-50/30 dark:bg-slate-800/30">
        <div className="flex items-center gap-2 mb-3.5">
          <Table className="w-4.5 h-4.5 text-slate-500" />
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white font-display">
            로우 데이터 세부조회 및 분석
          </h3>
        </div>

        {/* Tab Triggers */}
        <div className="flex border-b border-slate-200 dark:border-slate-700 gap-1 text-xs">
          <button
            onClick={() => { setActiveTab('programs'); setSearchQuery(''); setCategoryFilter('all'); }}
            className={`px-3 py-2 -mb-px font-medium transition-colors border-b-2 ${
              activeTab === 'programs'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            취업프로그램 ({programs.length}건)
          </button>
          <button
            onClick={() => { setActiveTab('consultations'); setSearchQuery(''); setCategoryFilter('all'); }}
            className={`px-3 py-2 -mb-px font-medium transition-colors border-b-2 ${
              activeTab === 'consultations'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            상담 ({consultations.length}건)
          </button>
          <button
            onClick={() => { setActiveTab('matchings'); setSearchQuery(''); setCategoryFilter('all'); }}
            className={`px-3 py-2 -mb-px font-medium transition-colors border-b-2 ${
              activeTab === 'matchings'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            기업-청년연계 ({matchings.length}건)
          </button>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="p-3.5 border-b border-slate-100 dark:border-slate-700/60 bg-slate-50/10 flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="이름, 식별코드, 프로그램명 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="flex gap-2 items-center">
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as CategoryType | 'all')}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-hidden focus:border-emerald-500 text-slate-700 dark:text-slate-300"
          >
            <option value="all">모든 구분 필터</option>
            <option value="재학생">재학생</option>
            <option value="졸업생">졸업생</option>
            <option value="지역청년">지역청년</option>
            <option value="기타">기타 (미상)</option>
          </select>
        </div>
      </div>

      {/* Table Data list */}
      <div className="max-h-80 overflow-y-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-slate-50/50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 font-semibold sticky top-0 border-b border-slate-100 dark:border-slate-700/60 z-10">
            <tr>
              <th className="py-2.5 px-3.5 w-12 text-center">행번호</th>
              <th className="py-2.5 px-3">이름</th>
              <th className="py-2.5 px-3">식별코드</th>
              <th className="py-2.5 px-3">구분</th>
              <th className="py-2.5 px-3">성별</th>
              {activeTab === 'programs' && (
                <>
                  <th className="py-2.5 px-3">프로그램 구분</th>
                  <th className="py-2.5 px-3">프로그램명</th>
                </>
              )}
              {activeTab === 'consultations' && <th className="py-2.5 px-3">상담명</th>}
              {activeTab === 'matchings' && <th className="py-2.5 px-3">프로그램명</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/40 text-slate-700 dark:text-slate-300">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-slate-400 dark:text-slate-500">
                  조건에 일치하는 행이 없습니다.
                </td>
              </tr>
            ) : (
              filteredRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10">
                  <td className="py-2 px-3.5 text-center text-slate-400 font-mono">{row.rowNum}</td>
                  <td className="py-2 px-3 font-semibold text-slate-900 dark:text-white">{row.name || '-'}</td>
                  <td className="py-2 px-3 font-mono text-slate-500">{row.idCode || <span className="text-rose-500 bg-rose-50 dark:bg-rose-950/20 px-1 rounded">누락</span>}</td>
                  <td className="py-2 px-3">
                    <span className={`px-1.5 py-0.5 rounded-sm text-[10px] font-medium ${
                      row.category === '재학생' ? 'bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300 border border-sky-100/50' :
                      row.category === '졸업생' ? 'bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 border border-purple-100/50' :
                      row.category === '지역청년' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-100/50' :
                      'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-100/50'
                    }`}>
                      {row.category}
                      {row.category === '기타' && row.originalCategory && ` (${row.originalCategory})`}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-slate-500">{row.gender || '-'}</td>
                  {row.sheetType === '취업프로그램' && (
                    <>
                      <td className="py-2 px-3 text-slate-600 dark:text-slate-400 truncate max-w-40" title={row.programCategory}>{row.programCategory || '-'}</td>
                      <td className="py-2 px-3 text-slate-900 dark:text-slate-100 font-medium truncate max-w-60" title={row.programName}>{row.programName || '-'}</td>
                    </>
                  )}
                  {row.sheetType === '상담' && (
                    <td className="py-2 px-3 text-slate-900 dark:text-slate-100 font-medium truncate max-w-60" title={row.consultationName}>{row.consultationName || '-'}</td>
                  )}
                  {row.sheetType === '기업-청년연계' && (
                    <td className="py-2 px-3 text-slate-900 dark:text-slate-100 font-medium truncate max-w-60" title={row.programName}>{row.programName || '-'}</td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="p-2.5 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400 text-right">
        전체 {activeRows.length}개 중 {filteredRows.length}개 항목 표시중
      </div>
    </div>
  );
}
