import React, { useRef, useState } from 'react';
import { UploadCloud, FileSpreadsheet, Sparkles, Download, AlertCircle } from 'lucide-react';
import { generateTemplateFile } from '../utils/excelParser';

interface UploadZoneProps {
  onFileParsed: (arrayBuffer: ArrayBuffer, fileName: string) => void;
  onLoadDemo: () => void;
  fileName: string | null;
  errorMsg: string | null;
}

export default function UploadZone({ onFileParsed, onLoadDemo, fileName, errorMsg }: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      readFile(file);
    }
  };

  const readFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        onFileParsed(e.target.result as ArrayBuffer, file.name);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext === 'xlsx' || ext === 'hwpx' || ext === 'hwp') {
        readFile(file);
      } else {
        alert('지원되는 파일 형식(.xlsx, .hwpx, .hwp)만 업로드할 수 있습니다.');
      }
    }
  };

  return (
    <div className="w-full">
      <div
        id="dropzone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center w-full h-56 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
          isDragging
            ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/15'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 hover:border-emerald-500 hover:bg-slate-100/50 dark:hover:bg-slate-900/70'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".xlsx, .hwpx, .hwp"
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
          <div className="p-3 mb-3 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">
            <UploadCloud className="w-8 h-8" />
          </div>
          <p className="mb-2 text-sm text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">파일 업로드</span>
            {' '}또는 드래그 앤 드롭
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            엑셀 통합 문서(*.xlsx) 또는 한글 파일(*.hwpx, *.hwp) 지원
          </p>
          
          {fileName && (
            <div className="mt-4 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
              <FileSpreadsheet className="w-4 h-4" />
              <span>{fileName}</span>
            </div>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="mt-3 flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-300 text-xs fade-in">
          <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-rose-800 dark:text-rose-400 mb-0.5">파일 업로드 오류</p>
            <p className="leading-relaxed whitespace-pre-line">{errorMsg}</p>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2.5 justify-center">
        <button
          id="btn-download-template"
          onClick={(e) => {
            e.stopPropagation();
            generateTemplateFile();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          양식 템플릿 다운로드
        </button>

        <button
          id="btn-load-demo"
          onClick={(e) => {
            e.stopPropagation();
            onLoadDemo();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/55 transition"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
          데모 데이터 채우기 (데모 실행)
        </button>
      </div>
    </div>
  );
}
