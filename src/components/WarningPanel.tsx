import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, CheckCircle, Info } from 'lucide-react';
import { ValidationError } from '../types';

interface WarningPanelProps {
  errors: ValidationError[];
}

export default function WarningPanel({ errors }: WarningPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (errors.length === 0) {
    return (
      <div className="w-full flex items-center gap-2.5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300">
        <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <div className="text-xs">
          <span className="font-semibold">데이터 무결성 검사 통과:</span> 누락되거나 오분류된 로우 데이터가 발견되지 않았습니다. 모든 행이 정상적으로 범주화되었습니다.
        </div>
      </div>
    );
  }

  const missingIds = errors.filter(e => e.type === 'missing_id');
  const invalidCats = errors.filter(e => e.type === 'invalid_category');

  return (
    <div className="w-full bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200 dark:border-amber-900/40 rounded-xl overflow-hidden shadow-xs transition-all duration-300">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-amber-50 dark:hover:bg-amber-950/15 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              데이터 정합성 주의 및 수정 권고 ({errors.length}건 발견)
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              식별코드 누락 {missingIds.length}건 | 잘못된 구분값 {invalidCats.length}건 (일부 항목 보정 완료)
            </p>
          </div>
        </div>
        <button className="text-slate-400 hover:text-slate-600">
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {isOpen && (
        <div className="px-4 pb-4 border-t border-amber-200/50 dark:border-amber-900/30 text-xs">
          {/* Detailed explanations */}
          <div className="my-3 p-3 bg-white dark:bg-slate-800/80 rounded-lg border border-amber-200/40 dark:border-amber-900/20 text-slate-600 dark:text-slate-300 flex items-start gap-2 leading-relaxed">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>시스템 자동 보정 처리 안내:</strong>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li><strong>식별코드 누락:</strong> 고유 실인원 집계(표1)에서는 제외되며, 누적 건수 집계(표2)에는 정상 합산됩니다.</li>
                <li><strong>정의되지 않은 구분값:</strong> 공백이나 다른 텍스트는 자동으로 <code className="px-1 py-0.5 bg-slate-100 dark:bg-slate-800 text-rose-600 rounded">기타</code> 분류로 집계되었습니다. 원본 엑셀 파일을 수정 후 재업로드 하시면 더욱 정확한 보고서가 생성됩니다.</li>
              </ul>
            </div>
          </div>

          {/* Table list */}
          <div className="max-h-56 overflow-y-auto border border-amber-200/30 dark:border-amber-900/20 rounded-lg divide-y divide-amber-200/30 dark:divide-amber-900/10">
            {errors.map((err, idx) => (
              <div key={idx} className="p-2.5 flex flex-wrap items-center justify-between gap-2 bg-white/40 dark:bg-slate-900/15 hover:bg-white dark:hover:bg-slate-900/30 transition-colors">
                <div className="flex items-center gap-2">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                    err.type === 'missing_id' 
                      ? 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border border-rose-100' 
                      : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-100'
                  }`}>
                    {err.type === 'missing_id' ? '식별코드 누락' : '구분 오탈자'}
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{err.name}</span>
                  <span className="text-slate-400 dark:text-slate-500">|</span>
                  <span className="text-slate-500 dark:text-slate-400">
                    시트: <strong className="text-slate-700 dark:text-slate-300 font-medium">{err.sheet}</strong> ({err.row}번째 행)
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400">
                  {err.message}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
