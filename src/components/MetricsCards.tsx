import { Users, FileText, CheckCircle, Target, Percent, GraduationCap } from 'lucide-react';
import { Table1Data, Table2Data } from '../types';

interface MetricsCardsProps {
  table1: Table1Data;
  table2: Table2Data;
  targetCount: number;
  targetPeopleCount: number;
  totalStudentCount?: number;
}

export default function MetricsCards({ table1, table2, targetCount, targetPeopleCount, totalStudentCount = 5000 }: MetricsCardsProps) {
  // Goal status colors
  const getProgressBarColor = (ratio: number) => {
    if (ratio >= 100) return 'bg-emerald-500';
    if (ratio >= 70) return 'bg-sky-500';
    if (ratio >= 40) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getBadgeColor = (ratio: number) => {
    if (ratio >= 100) return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-100 dark:border-emerald-900/30';
    if (ratio >= 70) return 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border-sky-100 dark:border-sky-900/30';
    if (ratio >= 40) return 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-100 dark:border-amber-900/30';
    return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-100 dark:border-rose-900/30';
  };

  const peopleAchievementRatio = targetPeopleCount > 0
    ? Math.round((table1.totalUnique / targetPeopleCount) * 100 * 10) / 10
    : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full">
      {/* 0. 전체재학생수 (baseline) */}
      <div className="flex flex-col p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs hover:shadow-md transition duration-300 justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">전체재학생수</span>
            <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {totalStudentCount.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">명</span>
          </div>
        </div>
        <div className="mt-3.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-700/40 pt-2 font-medium">
          <span>참여인원: {table1.totalUnique}명</span>
          <span>참여율: {totalStudentCount > 0 ? Math.round((table1.totalUnique / totalStudentCount) * 100 * 10) / 10 : 0}%</span>
        </div>
      </div>

      {/* 1. 전체 고유 참여자 수 */}
      <div className="flex flex-col p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs hover:shadow-md transition duration-300 justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">참여 실제인원 (중복제외)</span>
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {table1.totalUnique.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">명</span>
            
            <span className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-100 dark:border-amber-900/20 ml-auto">
              지역청년 {table1.localYouthRatio}%
            </span>
          </div>
        </div>
        <div className="mt-3.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-700/40 pt-2 font-medium">
          <span>재학생: {table1.studentCount}명</span>
          <span>지역청년: {table1.localYouthCount}명</span>
        </div>
      </div>

      {/* 2. 전체 누적 건수 */}
      <div className="flex flex-col p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs hover:shadow-md transition duration-300 justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">전체 누적 건수 (중복포함)</span>
            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
              {table2.totalCumulative.toLocaleString()}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">건</span>
          </div>
        </div>
        <div className="mt-3.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-700/40 pt-2 font-medium">
          <span>상담: {table2.consultation.total}건</span>
          <span>프로그램: {table2.program.total}건</span>
          <span>연계: {table2.matching.total}건</span>
        </div>
      </div>

      {/* 3. 인원 목표 대비 달성률 */}
      <div className="flex flex-col p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs hover:shadow-md transition duration-300 justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">인원 목표 달성률 (실인원)</span>
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                {peopleAchievementRatio}%
              </span>
            </div>
            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 font-mono">
              목표: {targetPeopleCount.toLocaleString()}명
            </span>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-3.5 border-t border-slate-100 dark:border-slate-700/40 pt-2">
          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden mb-1">
            <div 
              className={`h-1.5 rounded-full transition-all duration-500 ${getProgressBarColor(peopleAchievementRatio)}`}
              style={{ width: `${Math.min(peopleAchievementRatio, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[9px] text-slate-400 dark:text-slate-500 font-mono">
            <span>실적: {table1.totalUnique}명</span>
            <span>달성률</span>
          </div>
        </div>
      </div>

      {/* 4. 건수 목표 대비 달성률 */}
      <div className="flex flex-col p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs hover:shadow-md transition duration-300 justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">건수 목표 달성률 (누적건수)</span>
            <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
                {table2.achievementRatio}%
              </span>
            </div>
            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 font-mono">
              목표: {targetCount.toLocaleString()}건
            </span>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-3.5 border-t border-slate-100 dark:border-slate-700/40 pt-2">
          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden mb-1">
            <div 
              className={`h-1.5 rounded-full transition-all duration-500 ${getProgressBarColor(table2.achievementRatio)}`}
              style={{ width: `${Math.min(table2.achievementRatio, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-[9px] text-slate-400 dark:text-slate-500 font-mono">
            <span>실적: {table2.totalCumulative}건</span>
            <span>달성률</span>
          </div>
        </div>
      </div>
    </div>
  );
}
