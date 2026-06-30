export type CategoryType = '재학생' | '졸업생' | '지역청년' | '기타';

export interface ProgramRow {
  sheetType: '취업프로그램';
  programCategory: string; // 프로그램 구분
  programName: string;     // 프로그램명
  category: CategoryType;  // 구분
  idCode: string;          // 식별코드
  gender: '남' | '여' | string;
  name: string;
  originalCategory: string; // raw value for troubleshooting
  rowNum: number;
}

export interface ConsultationRow {
  sheetType: '상담';
  consultationName: string; // 상담명
  category: CategoryType;   // 구분
  idCode: string;           // 식별코드
  gender: '남' | '여' | string;
  name: string;
  originalCategory: string;
  rowNum: number;
}

export interface MatchingRow {
  sheetType: '기업-청년연계';
  programName: string;     // 프로그램명
  category: CategoryType;  // 구분
  idCode: string;          // 식별코드
  gender: '남' | '여' | string;
  name: string;
  originalCategory: string;
  rowNum: number;
}

export type RawRow = ProgramRow | ConsultationRow | MatchingRow;

export interface ValidationError {
  sheet: string;
  row: number;
  column: string;
  type: 'missing_id' | 'invalid_category' | 'empty_field';
  message: string;
  name: string;
}

export interface GenderBreakdown {
  male: number;
  female: number;
  unknown: number;
}

export interface Table1Data {
  totalUnique: number;
  studentCount: number;
  graduateCount: number;
  localYouthCount: number;
  otherCount: number;
  localYouthRatio: number;
  totalGender: GenderBreakdown;
  studentGender: GenderBreakdown;
  graduateGender: GenderBreakdown;
  localYouthGender: GenderBreakdown;
  otherGender: GenderBreakdown;
}

export interface CategoryBreakdown {
  student: number;
  graduate: number;
  localYouth: number;
  other: number;
  total: number;
  studentMale?: number;
  studentFemale?: number;
  graduateMale?: number;
  graduateFemale?: number;
  localYouthMale?: number;
  localYouthFemale?: number;
  otherMale?: number;
  otherFemale?: number;
}

export interface Table2Data {
  totalCumulative: number;
  achievementRatio: number; // %
  consultation: CategoryBreakdown;
  program: CategoryBreakdown;
  matching: CategoryBreakdown;
  consultationByName?: Record<string, number>;
}

export interface ParsedDataResult {
  programs: ProgramRow[];
  consultations: ConsultationRow[];
  matchings: MatchingRow[];
  errors: ValidationError[];
  isValid: boolean;
  sheetsChecked: {
    programs: boolean;
    consultations: boolean;
    matchings: boolean;
  };
  missingSheets: string[];
}
