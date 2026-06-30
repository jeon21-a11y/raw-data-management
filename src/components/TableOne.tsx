import { Table1Data, GenderBreakdown } from '../types';
import { HelpCircle, Users } from 'lucide-react';

interface TableOneProps {
  data: Table1Data;
}

function GenderRows({ gender, total, label }: { gender: GenderBreakdown; total: number; label: string }) {
  return (
    <>
      <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10">
        <td className="py-2 px-4 pl-10 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <span className="w-1 h-1 rounded-full bg-blue-400" />
          {label} 남성
        </td>
        <td className="py-2 px-4 text-right font-mono text-xs">
          {gender.male.toLocaleString()} 명
        </td>
        <td className="py-2 px-4 text-right font-mono text-[11px] text-slate-500">
          {total > 0 ? Math.round((gender.male / total) * 100 * 10) / 10 : 0} %
        </td>
      </tr>
      <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10">
        <td className="py-2 px-4 pl-10 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <span className="w-1 h-1 rounded-full bg-pink-400" />
          {label} 여성
        </td>
        <td className="py-2 px-4 text-right font-mono text-xs">
          {gender.female.toLocaleString()} 명
        </td>
        <td className="py-2 px-4 text-right font-mono text-[11px] text-slate-500">
          {total > 0 ? Math.round((gender.female / total) * 100 * 10) / 10 : 0} %
        </td>
      </tr>
      {gender.unknown > 0 && (
        <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10">
          <td className="py-2 px-4 pl-10 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-slate-400" />
            {label} 미상
          </td>
          <td className="py-2 px-4 text-right font-mono text-xs text-slate-500">
            {gender.unknown.toLocaleString()} 명
          </td>
          <td className="py-2 px-4 text-right font-mono text-[11px] text-slate-500">
            {total > 0 ? Math.round((gender.unknown / total) * 100 * 10) / 10 : 0} %
          </td>
        </tr>
      )}
    </>
  );
}

function CategoryRow({ label, count, total, gender, color }: {
  label: string; count: number; total: number; gender: GenderBreakdown; color?: string;
}) {
  return (
    <>
      <tr className={`hover:bg-slate-50/50 dark:hover:bg-slate-700/10 ${color || ''}`}>
        <td className="py-3 px-4 pl-6 text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
          {label}
        </td>
        <td className="py-3 px-4 text-right font-mono">
          {count.toLocaleString()} 명
        </td>
        <td className="py-3 px-4 text-right font-mono text-xs text-slate-500">
          {total > 0 ? Math.round((count / total) * 100 * 10) / 10 : 0} %
        </td>
      </tr>
      <GenderRows gender={gender} total={count} label={label} />
    </>
  );
}

export default function TableOne({ data }: TableOneProps) {
  return (
    <div className="w-full bg-white dark:bg-slate-800 rounded-xl border-2 border-emerald-200 dark:border-emerald-800/60 shadow-md ring-1 ring-emerald-500/10 overflow-hidden">
      <div className="p-4 border-b border-emerald-100 dark:border-emerald-800/40 flex items-center justify-between bg-emerald-50/80 dark:bg-emerald-950/40">
        <div className="flex items-center gap-2">
          <Users className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white font-display">
            [표 1] 전체 참여자 수 (중복 제거 실제인원)
          </h3>
        </div>
        <div className="group relative flex items-center">
          <HelpCircle className="w-4 h-4 text-slate-400 hover:text-slate-500 cursor-pointer" />
          <div className="absolute right-0 top-6 hidden group-hover:block w-72 p-2.5 bg-slate-900 text-white text-[11px] rounded-lg shadow-lg z-20 font-sans leading-normal">
            3개 시트(상담, 취업프로그램, 기업-청년연계) 전체 데이터를 통합하고 동일한 <strong>식별코드</strong>를 기준으로 중복을 제거하여 실제 참여 인원을 산출합니다.
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-700/50 bg-slate-50/30 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400 text-xs font-semibold">
              <th className="py-3 px-4 font-medium">항목</th>
              <th className="py-3 px-4 text-right font-medium">전체 누적 값 (명)</th>
              <th className="py-3 px-4 text-right font-medium">비율 (%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/40 text-sm text-slate-700 dark:text-slate-300">
            {/* 전체참여자수 */}
            <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10 font-semibold bg-emerald-50/10 dark:bg-emerald-950/5">
              <td className="py-3.5 px-4 text-slate-900 dark:text-white">전체참여자수</td>
              <td className="py-3.5 px-4 text-right font-mono text-emerald-600 dark:text-emerald-400 text-base">
                {data.totalUnique.toLocaleString()} 명
              </td>
              <td className="py-3.5 px-4 text-right font-mono text-slate-500 dark:text-slate-400">100.0 %</td>
            </tr>
            <GenderRows gender={data.totalGender} total={data.totalUnique} label="전체" />

            {/* 구분별 행 */}
            <CategoryRow label="재학생수" count={data.studentCount} total={data.totalUnique} gender={data.studentGender} />
            <CategoryRow label="졸업생수" count={data.graduateCount} total={data.totalUnique} gender={data.graduateGender} />
            <CategoryRow
              label="지역청년수"
              count={data.localYouthCount}
              total={data.totalUnique}
              gender={data.localYouthGender}
              color="bg-amber-50/5 dark:bg-amber-950/5"
            />
            {data.otherCount > 0 && (
              <CategoryRow
                label="기타 (미상/분류오류)"
                count={data.otherCount}
                total={data.totalUnique}
                gender={data.otherGender}
                color="bg-rose-50/5 dark:bg-rose-950/5"
              />
            )}

            {/* 지역청년 비율 */}
            <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10 font-semibold bg-slate-50/50 dark:bg-slate-800/40">
              <td className="py-3.5 px-4 text-slate-900 dark:text-white">지역청년 비율</td>
              <td className="py-3.5 px-4 text-right font-mono text-slate-900 dark:text-white" colSpan={2}>
                <span className="text-base text-amber-600 dark:text-amber-400">{data.localYouthRatio} %</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
