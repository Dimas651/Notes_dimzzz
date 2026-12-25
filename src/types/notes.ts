export type NoteCategory =
  | 'INTITO'
  | 'WASTE'
  | 'PROCESS'
  | 'DAILY_SO'
  | 'PENYUSUTAN'
  | 'VARIANCE'
  | 'SOLD_ITEM'
  | 'RUMUS'
  | 'UMUM';

export type IssueTabKey =
  | 'INTITO'
  | 'WASTE'
  | 'PROCESS'
  | 'DAILY_SO'
  | 'PENYUSUTAN'
  | 'VARIANCE'
  | 'SOLD_ITEM'
  | 'LAINNYA';

export type MasteryLevel = 'BARU' | 'LATIHAN' | 'PAHAM';
export type IssueSeverity = 'RENDAH' | 'SEDANG' | 'TINGGI';
export type IssueStatus = 'TERBUKA' | 'DIPANTAU' | 'SELESAI';
export type CaseConfidence = 'HIPOTESIS' | 'TERBUKTI';
export type RootCauseCategory =
  | 'HUMAN_ERROR'
  | 'RUMUS_SHEET'
  | 'OPERASIONAL'
  | 'UOM_KONVERSI'
  | 'DOKUMEN_SJ'
  | 'LAINNYA';

export interface LearningNote {
  id: string;
  title: string;
  category: NoteCategory;
  content: string;
  mastery: MasteryLevel;
  pinned: boolean;
  tags: string[];
  updatedAt: number;
}

export interface StoreIssue {
  id: string;
  title: string;
  tab: IssueTabKey;
  incidentDate: string;
  severity: IssueSeverity;
  status: IssueStatus;
  chronology: string;
  rootCause: string;
  solution: string;
  updatedAt: number;
}

export interface StoreNote {
  id: string;
  storeName: string;
  region: string;
  picName: string;
  characteristics: string;
  generalNotes: string;
  issues: StoreIssue[];
  updatedAt: number;
}

export interface CaseBreakdown {
  id: string;
  title: string;
  storeName: string;
  tab: IssueTabKey;
  confidence: CaseConfidence;
  symptoms: string;
  dataSnapshot: string;
  checklist: string[];
  whys: string[];
  rootCauseCategory: RootCauseCategory;
  rootCauseSummary: string;
  solution: string;
  keyTakeaway: string;
  updatedAt: number;
}

export const NOTE_CATEGORY_LABEL: Record<NoteCategory, string> = {
  INTITO: 'In, TITO',
  WASTE: 'Waste - Management',
  PROCESS: 'Process - Management',
  DAILY_SO: 'Daily - SO',
  PENYUSUTAN: 'Penyusutan',
  VARIANCE: 'Variance - Usage',
  SOLD_ITEM: 'Sold Item',
  RUMUS: 'Rumus & Sheet',
  UMUM: 'Umum / Lainnya',
};

export const ISSUE_TAB_LABEL: Record<IssueTabKey, string> = {
  INTITO: 'In, TITO',
  WASTE: 'Waste',
  PROCESS: 'Process',
  DAILY_SO: 'Daily SO',
  PENYUSUTAN: 'Penyusutan',
  VARIANCE: 'Variance',
  SOLD_ITEM: 'Sold Item',
  LAINNYA: 'Lainnya',
};

export const ROOT_CAUSE_LABEL: Record<RootCauseCategory, string> = {
  HUMAN_ERROR: 'Human Error / Input',
  RUMUS_SHEET: 'Rumus / Struktur Sheet',
  OPERASIONAL: 'Operasional Store',
  UOM_KONVERSI: 'UOM / Konversi / Desimal',
  DOKUMEN_SJ: 'Dokumen / Surat Jalan',
  LAINNYA: 'Lainnya',
};

export const INVESTIGATION_CHECKLIST = [
  { id: 'formula_intact', label: 'Rumus System & Actual utuh (tidak tertimpa angka manual / #REF!)' },
  { id: 'criteria_typo', label: 'Tidak ada spasi berlebih / typo nama item di kriteria SUMIFS' },
  { id: 'h_minus_1', label: 'Stok awal H-1 di Daily - SO cocok dengan hari sebelumnya' },
  { id: 'intito_sync', label: 'Semua IN, Transfer IN, Transfer OUT sesuai Surat Jalan' },
  { id: 'process_io', label: 'Input Process & hasil jadi tidak terbalik / tidak salah UOM' },
  { id: 'waste_cat', label: 'Kategori Waste tepat (Sortir / Retur / Open / Potong)' },
  { id: 'decimal_comma', label: 'Tidak ada QTY desimal memakai koma (,) alih-alih titik (.)' },
  { id: 'double_input', label: 'Tidak ada double input di tanggal & item yang sama' },
] as const;