import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Table1Data, Table2Data } from '../types';
import { PieChart as PieIcon, BarChart3 as BarIcon, TrendingUp } from 'lucide-react';

interface DashboardChartsProps {
  table1: Table1Data;
  table2: Table2Data;
}

export default function DashboardCharts({ table1, table2 }: DashboardChartsProps) {
  // Chart 1: Table 1 (Unique participant breakdown)
  const pieData = [
    { name: '재학생', value: table1.studentCount, color: '#0ea5e9' }, // sky-500
    { name: '졸업생', value: table1.graduateCount, color: '#a855f7' }, // purple-500
    { name: '지역청년', value: table1.localYouthCount, color: '#f59e0b' }, // amber-500
  ];

  // Include '기타' only if it exists
  if (table1.otherCount > 0) {
    pieData.push({ name: '기타 (미상)', value: table1.otherCount, color: '#f43f5e' }); // rose-500
  }

  // Filter out any slices with 0 value to prevent visual bugs in Recharts
  const filteredPieData = pieData.filter(d => d.value > 0);

  // Chart 2: Table 2 (Cumulative count by sector & categories)
  const barData = [
    {
      name: '취업상담',
      '재학생': table2.consultation.student,
      '졸업생': table2.consultation.graduate,
      '지역청년': table2.consultation.localYouth,
      '기타': table2.consultation.other,
      '총합': table2.consultation.total,
    },
    {
      name: '취업지원프로그램',
      '재학생': table2.program.student,
      '졸업생': table2.program.graduate,
      '지역청년': table2.program.localYouth,
      '기타': table2.program.other,
      '총합': table2.program.total,
    },
    {
      name: '기업발굴 매칭',
      '재학생': table2.matching.student,
      '졸업생': table2.matching.graduate,
      '지역청년': table2.matching.localYouth,
      '기타': table2.matching.other,
      '총합': table2.matching.total,
    },
  ];

  // Custom tooltips to maintain premium styled theme
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const total = table1.totalUnique || 1;
      const ratio = Math.round((data.value / total) * 100 * 10) / 10;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl border border-slate-800 text-xs">
          <p className="font-semibold mb-1 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: data.color }} />
            {data.name}
          </p>
          <div className="space-y-0.5 text-[11px] text-slate-300 font-mono">
            <p>참여 실제인원: {data.value.toLocaleString()} 명</p>
            <p>실제 점유율: {ratio} %</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-xl border border-slate-800 text-xs font-sans">
          <p className="font-bold border-b border-slate-800 pb-1.5 mb-2 text-slate-200">{label}</p>
          <div className="space-y-1 text-[11px] font-mono">
            {payload.map((p: any, i: number) => {
              if (p.name === '총합') return null; // we show breakdown mostly
              if (p.value === 0) return null;
              return (
                <div key={i} className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color }} />
                    {p.name}
                  </span>
                  <span className="font-semibold text-white">{p.value} 건</span>
                </div>
              );
            })}
            <div className="border-t border-slate-800 pt-1.5 mt-1.5 flex items-center justify-between text-emerald-400 font-semibold font-sans">
              <span>총 누적 건수</span>
              <span>{payload[0].payload.총합} 건</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
      {/* 1. Table 1: Unique participant breakdown chart */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs flex flex-col h-96">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-700/40 pb-3">
          <div className="flex items-center gap-2">
            <PieIcon className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white font-display">
              참여 실제인원 점유 분포 (중복 제외)
            </h3>
          </div>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 font-mono">
            N = {table1.totalUnique} 명
          </span>
        </div>

        {filteredPieData.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
            데이터가 비어 있습니다.
          </div>
        ) : (
          <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-4">
            <div className="w-full sm:w-1/2 h-56 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomPieTooltip />} />
                  <Pie
                    data={filteredPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {filteredPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              {/* Center counter */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <p className="text-2xl font-extrabold font-mono text-slate-800 dark:text-slate-100 leading-none">
                  {table1.totalUnique}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-medium font-sans">
                  전체 참여자수
                </p>
              </div>
            </div>

            {/* Custom Interactive Legend */}
            <div className="flex flex-col gap-2.5 w-full sm:w-1/2 px-2 text-xs">
              {filteredPieData.map((item, idx) => {
                const percentage = table1.totalUnique > 0
                  ? Math.round((item.value / table1.totalUnique) * 100 * 10) / 10
                  : 0;
                return (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/40 hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition duration-150">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{item.name}</span>
                    </div>
                    <div className="flex items-baseline gap-2 font-mono">
                      <span className="font-bold text-slate-900 dark:text-white">{item.value}명</span>
                      <span className="text-[10px] text-slate-400">({percentage}%)</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Table 2: Business cumulative stacked bar chart */}
      <div className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-xs flex flex-col h-96">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-700/40 pb-3">
          <div className="flex items-center gap-2">
            <BarIcon className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white font-display">
              사업별 누적 건수 및 구분 분포 (중복 포함)
            </h3>
          </div>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 font-mono">
            Total = {table2.totalCumulative} 건
          </span>
        </div>

        {table2.totalCumulative === 0 ? (
          <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
            데이터가 비어 있습니다.
          </div>
        ) : (
          <div className="flex-1 w-full h-full text-xs">
            <ResponsiveContainer width="100%" height="92%">
              <BarChart
                data={barData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" className="hidden dark:block" opacity={0.3} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={10}
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={10}
                  tickLine={false} 
                  axisLine={false}
                />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
                <Legend 
                  verticalAlign="bottom" 
                  height={32}
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span className="text-[10px] font-medium text-slate-600 dark:text-slate-400">{value}</span>}
                />
                <Bar dataKey="재학생" stackId="a" fill="#0ea5e9" radius={[0, 0, 0, 0]} />
                <Bar dataKey="졸업생" stackId="a" fill="#a855f7" radius={[0, 0, 0, 0]} />
                <Bar dataKey="지역청년" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                {table2.consultation.other > 0 || table2.program.other > 0 || table2.matching.other > 0 ? (
                  <Bar dataKey="기타" stackId="a" fill="#f43f5e" radius={[3, 3, 0, 0]} />
                ) : null}
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
