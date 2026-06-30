import { Table2Data } from '../types';
import { HelpCircle, BarChart3, TrendingUp, Users } from 'lucide-react';

interface TableTwoProps {
  data: Table2Data;
  targetCount: number;
  totalUnique?: number;
  localYouthCount?: number;
  localYouthMale?: number;
  localYouthFemale?: number;
}

function sheetGenderFmt(breakdown: { studentMale?: number; studentFemale?: number; graduateMale?: number; graduateFemale?: number; localYouthMale?: number; localYouthFemale?: number; otherMale?: number; otherFemale?: number }) {
  const male = (breakdown.studentMale ?? 0) + (breakdown.graduateMale ?? 0) + (breakdown.localYouthMale ?? 0) + (breakdown.otherMale ?? 0);
  const female = (breakdown.studentFemale ?? 0) + (breakdown.graduateFemale ?? 0) + (breakdown.localYouthFemale ?? 0) + (breakdown.otherFemale ?? 0);
  const parts: string[] = [];
  if (male > 0) parts.push(`남성 ${male}건`);
  if (female > 0) parts.push(`여성 ${female}건`);
  return parts.length > 0 ? `(${parts.join(', ')})` : '';
}

export default function TableTwo({ data, targetCount, totalUnique, localYouthCount, localYouthMale, localYouthFemale }: TableTwoProps) {
  return (
    <div className="w-full bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs overflow-hidden">
      <div className="p-4 border-b border-slate-100 dark:border-slate-700/60 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white font-display">
            [표 2] 전체 건수 및 목표 달성률 (중복 포함 총 건수)
          </h3>
        </div>
        <div className="group relative flex items-center">
          <HelpCircle className="w-4 h-4 text-slate-400 hover:text-slate-500 cursor-pointer" />
          <div className="absolute right-0 top-6 hidden group-hover:block w-72 p-2.5 bg-slate-900 text-white text-[11px] rounded-lg shadow-lg z-20 font-sans leading-normal">
            중복을 제거하지 않고 각 시트의 전체 데이터 행(Row) 수를 합산하여 누적 건수를 산출합니다. 목표 수치 대비 실적 비율을 한눈에 확인할 수 있습니다.
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-700/50 bg-slate-50/30 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400 text-xs font-semibold">
              <th className="py-3 px-4 font-medium">구분</th>
              <th className="py-3 px-4 text-right font-medium">전체 누적 건수</th>
              <th className="py-3 px-4 text-right font-medium">비고 / 달성률</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/40 text-sm text-slate-700 dark:text-slate-300">
            {/* 참여자수 */}
            {totalUnique !== undefined && (
              <tr className="bg-emerald-50/30 dark:bg-emerald-950/10 font-semibold">
                <td className="py-3 px-4 text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-500" />
                  참여자수 (중복제거)
                </td>
                <td className="py-3 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  {totalUnique.toLocaleString()} 명
                </td>
                <td className="py-3 px-4 text-right text-xs text-emerald-600 dark:text-emerald-400">실제 참여 인원</td>
              </tr>
            )}

            {/* 지역청년 수혜인원 */}
            {localYouthCount !== undefined && localYouthCount > 0 && (
              <tr className="bg-amber-50/30 dark:bg-amber-950/10 font-semibold">
                <td className="py-3 px-4 text-amber-800 dark:text-amber-300 pl-4">지역청년 수혜인원</td>
                <td className="py-3 px-4 text-right font-mono text-amber-700 dark:text-amber-400 font-bold">
                  {localYouthCount.toLocaleString()} 명
                </td>
                <td className="py-3 px-4 text-right text-[10px] text-amber-600 dark:text-amber-400">
                  {localYouthMale && localYouthMale > 0 ? `남성 ${localYouthMale}명` : ''}{localYouthMale && localYouthMale > 0 && localYouthFemale && localYouthFemale > 0 ? ', ' : ''}{localYouthFemale && localYouthFemale > 0 ? `여성 ${localYouthFemale}명` : ''}
                </td>
              </tr>
            )}

            {/* 계 (Grand Total) */}
            <tr className="bg-slate-100/50 dark:bg-slate-800/60 font-semibold text-slate-900 dark:text-white">
              <td className="py-3.5 px-4 font-bold flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-indigo-500" />
                계 (Grand Total)
              </td>
              <td className="py-3.5 px-4 text-right font-mono text-base font-bold text-indigo-600 dark:text-indigo-400">
                {data.totalCumulative.toLocaleString()} 건
              </td>
              <td className="py-3.5 px-4 text-right">
                <span className="text-xs text-slate-500 dark:text-slate-400 mr-1.5">목표 대비 달성률:</span>
                <span className="font-mono text-sm px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300">
                  {data.achievementRatio}%
                </span>
              </td>
            </tr>

            {/* --- 1. 취업상담 소계 --- */}
            <tr className="font-medium bg-slate-50/20 dark:bg-slate-800/20">
              <td className="py-3 px-4 text-slate-900 dark:text-white pl-4">취업상담 소계</td>
              <td className="py-3 px-4 text-right font-mono font-semibold">{data.consultation.total.toLocaleString()} 건</td>
              <td className="py-3 px-4 text-right text-xs text-slate-500">{sheetGenderFmt(data.consultation)}</td>
            </tr>
            {/* 상담명별 세분화 */}
            {data.consultationByName && Object.entries(data.consultationByName).map(([name, count]) => (
              <tr key={name} className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-indigo-600 dark:text-indigo-400">
                <td className="py-2 px-4 pl-8">∟ {name}</td>
                <td className="py-2 px-4 text-right font-mono">{count.toLocaleString()} 건</td>
                <td className="py-2 px-4 text-right font-mono text-[10px] text-slate-400">
                  {data.consultation.total > 0 ? Math.round((count / data.consultation.total) * 1000) / 10 : 0}%
                </td>
              </tr>
            ))}
            <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-slate-600 dark:text-slate-400">
              <td className="py-2.5 px-4 pl-10">┖ 재학생</td>
              <td className="py-2.5 px-4 text-right font-mono">{data.consultation.student.toLocaleString()} 건</td>
              <td className="py-2.5 px-4 text-right font-mono text-[10px] text-slate-400">
                {data.consultation.total > 0 ? Math.round((data.consultation.student / data.consultation.total) * 1000) / 10 : 0}%
              </td>
            </tr>
            <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-slate-600 dark:text-slate-400">
              <td className="py-2.5 px-4 pl-10">┖ 졸업생</td>
              <td className="py-2.5 px-4 text-right font-mono">{data.consultation.graduate.toLocaleString()} 건</td>
              <td className="py-2.5 px-4 text-right font-mono text-[10px] text-slate-400">
                {data.consultation.total > 0 ? Math.round((data.consultation.graduate / data.consultation.total) * 1000) / 10 : 0}%
              </td>
            </tr>
            <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-slate-600 dark:text-slate-400">
              <td className="py-2.5 px-4 pl-10">┖ 지역청년</td>
              <td className="py-2.5 px-4 text-right font-mono">{data.consultation.localYouth.toLocaleString()} 건</td>
              <td className="py-2.5 px-4 text-right font-mono text-[10px] text-slate-400">
                {data.consultation.total > 0 ? Math.round((data.consultation.localYouth / data.consultation.total) * 1000) / 10 : 0}%
              </td>
            </tr>
            {data.consultation.other > 0 && (
              <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-rose-600 dark:text-rose-400 bg-rose-50/10">
                <td className="py-2.5 px-4 pl-10">┖ 기타 (미상)</td>
                <td className="py-2.5 px-4 text-right font-mono">{data.consultation.other.toLocaleString()} 건</td>
                <td className="py-2.5 px-4 text-right font-mono text-[10px]">오분류 데이터</td>
              </tr>
            )}

            {/* --- 2. 취업지원프로그램 소계 --- */}
            <tr className="font-medium bg-slate-50/20 dark:bg-slate-800/20">
              <td className="py-3 px-4 text-slate-900 dark:text-white pl-4">취업지원프로그램 소계</td>
              <td className="py-3 px-4 text-right font-mono font-semibold">{data.program.total.toLocaleString()} 건</td>
              <td className="py-3 px-4 text-right text-xs text-slate-500">{sheetGenderFmt(data.program)}</td>
            </tr>
            <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-slate-600 dark:text-slate-400">
              <td className="py-2.5 px-4 pl-10">┖ 재학생</td>
              <td className="py-2.5 px-4 text-right font-mono">{data.program.student.toLocaleString()} 건</td>
              <td className="py-2.5 px-4 text-right font-mono text-[10px] text-slate-400">
                {data.program.total > 0 ? Math.round((data.program.student / data.program.total) * 1000) / 10 : 0}%
              </td>
            </tr>
            <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-slate-600 dark:text-slate-400">
              <td className="py-2.5 px-4 pl-10">┖ 졸업생</td>
              <td className="py-2.5 px-4 text-right font-mono">{data.program.graduate.toLocaleString()} 건</td>
              <td className="py-2.5 px-4 text-right font-mono text-[10px] text-slate-400">
                {data.program.total > 0 ? Math.round((data.program.graduate / data.program.total) * 1000) / 10 : 0}%
              </td>
            </tr>
            <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-slate-600 dark:text-slate-400">
              <td className="py-2.5 px-4 pl-10">┖ 지역청년</td>
              <td className="py-2.5 px-4 text-right font-mono">{data.program.localYouth.toLocaleString()} 건</td>
              <td className="py-2.5 px-4 text-right font-mono text-[10px] text-slate-400">
                {data.program.total > 0 ? Math.round((data.program.localYouth / data.program.total) * 1000) / 10 : 0}%
              </td>
            </tr>
            {data.program.other > 0 && (
              <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-rose-600 dark:text-rose-400 bg-rose-50/10">
                <td className="py-2.5 px-4 pl-10">┖ 기타 (미상)</td>
                <td className="py-2.5 px-4 text-right font-mono">{data.program.other.toLocaleString()} 건</td>
                <td className="py-2.5 px-4 text-right font-mono text-[10px]">오분류 데이터</td>
              </tr>
            )}

            {/* --- 3. 기업발굴 매칭 소계 --- */}
            <tr className="font-medium bg-slate-50/20 dark:bg-slate-800/20">
              <td className="py-3 px-4 text-slate-900 dark:text-white pl-4">기업발굴 매칭 소계</td>
              <td className="py-3 px-4 text-right font-mono font-semibold">{data.matching.total.toLocaleString()} 건</td>
              <td className="py-3 px-4 text-right text-xs text-slate-500">{sheetGenderFmt(data.matching)}</td>
            </tr>
            <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-slate-600 dark:text-slate-400">
              <td className="py-2.5 px-4 pl-10">┖ 재학생</td>
              <td className="py-2.5 px-4 text-right font-mono">{data.matching.student.toLocaleString()} 건</td>
              <td className="py-2.5 px-4 text-right font-mono text-[10px] text-slate-400">
                {data.matching.total > 0 ? Math.round((data.matching.student / data.matching.total) * 1000) / 10 : 0}%
              </td>
            </tr>
            <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-slate-600 dark:text-slate-400">
              <td className="py-2.5 px-4 pl-10">┖ 졸업생</td>
              <td className="py-2.5 px-4 text-right font-mono">{data.matching.graduate.toLocaleString()} 건</td>
              <td className="py-2.5 px-4 text-right font-mono text-[10px] text-slate-400">
                {data.matching.total > 0 ? Math.round((data.matching.graduate / data.matching.total) * 1000) / 10 : 0}%
              </td>
            </tr>
            <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-slate-600 dark:text-slate-400">
              <td className="py-2.5 px-4 pl-10">┖ 지역청년</td>
              <td className="py-2.5 px-4 text-right font-mono">{data.matching.localYouth.toLocaleString()} 건</td>
              <td className="py-2.5 px-4 text-right font-mono text-[10px] text-slate-400">
                {data.matching.total > 0 ? Math.round((data.matching.localYouth / data.matching.total) * 1000) / 10 : 0}%
              </td>
            </tr>
            {data.matching.other > 0 && (
              <tr className="hover:bg-slate-50/30 dark:hover:bg-slate-700/5 text-xs text-rose-600 dark:text-rose-400 bg-rose-50/10">
                <td className="py-2.5 px-4 pl-10">┖ 기타 (미상)</td>
                <td className="py-2.5 px-4 text-right font-mono">{data.matching.other.toLocaleString()} 건</td>
                <td className="py-2.5 px-4 text-right font-mono text-[10px]">오분류 데이터</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}