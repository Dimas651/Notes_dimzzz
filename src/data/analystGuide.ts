import type { IssueTabKey, NoteCategory, RootCauseCategory } from '../types/notes';

export const SYSTEM_MODULES_GUIDE: Array<{
  id: string;
  category: NoteCategory;
  title: string;
  role: string;
  rule: string;
  pitfalls: string[];
}> = [
  {
    id: 'intito',
    category: 'INTITO',
    title: 'In, TITO',
    role: 'Mencatat barang masuk dari Supplier/Gudang (IN) dan mutasi antar store (Transfer IN / OUT).',
    rule: 'Wajib sesuai Surat Jalan (tanggal, store lawan, item, UOM, QTY).',
    pitfalls: ['Double input di tanggal & kategori sama', 'QTY desimal pakai koma', 'TO dicatat tapi TI belum'],
  },
  {
    id: 'waste',
    category: 'WASTE',
    title: 'Waste - Management',
    role: 'Mencatat bahan rusak, sortir, atau retur.',
    rule: 'Kategori menentukan pengurangan stok di Variance (Sortir / Retur).',
    pitfalls: ['Salah kategori / typo spasi', 'Retur tidak cocok dengan RTA', 'Foto timbangan kurang jelas'],
  },
  {
    id: 'process',
    category: 'PROCESS',
    title: 'Process - Management',
    role: 'Mencatat pengolahan bahan mentah menjadi setengah jadi.',
    rule: 'QTY bahan baku mengurangi stok utuh di Variance via SUMIFS.',
    pitfalls: ['Utuh & hasil potong tertukar', 'Salah satuan (gr vs kg)', 'Input ganda'],
  },
  {
    id: 'daily_so',
    category: 'DAILY_SO',
    title: 'Daily - SO',
    role: 'Stok fisik harian Utuh & Potong (jadi Stok Akhir H dan Stok Awal H-1).',
    rule: 'Desimal wajib pakai titik (9.85). Sub-baris merge Buah Peras hanya dibaca bagian Potong.',
    pitfalls: ['Koma desimal (9,85 terbaca 0)', 'Buah Fresh pcs diisi desimal', 'Frozen/Pemanis potong < 10 ml'],
  },
  {
    id: 'penyusutan',
    category: 'PENYUSUTAN',
    title: 'Penyusutan',
    role: 'Memantau % & nilai susut selama penyimpanan dan pengolahan.',
    rule: 'Item New Arrival dipisahkan agar tidak membuat susut palsu.',
    pitfalls: ['Susut melonjak karena salah SO H-1', 'Highlight merah belum dianalisa'],
  },
  {
    id: 'variance',
    category: 'VARIANCE',
    title: 'Variance - Usage',
    role: 'Membandingkan pemakaian teoritis (System) vs aktual (Actual).',
    rule: 'System = H-1 SO + IN + TI - (TO + Process + Waste Sortir + Retur). Negatif = Overuse, Positif = Underuse.',
    pitfalls: ['Actual negatif', 'Spasi ekstra di kriteria SUMIFS', 'Rumus tertimpa nilai manual'],
  },
  {
    id: 'sold_item',
    category: 'SOLD_ITEM',
    title: 'Sold Item',
    role: 'Penjualan POS (ESB) sebagai dasar pemakaian resep.',
    rule: 'Qty terjual × resep standar.',
    pitfalls: ['Data ESB belum sinkron', 'Nama menu berubah belum dipetakan'],
  },
];

export const ANALYSIS_STEPS = [
  { step: 1, title: 'Potret Gejala', desc: 'Catat Store, Tab, Tanggal, Item, angka System, Actual, dan selisihnya.' },
  { step: 2, title: 'Cek Rumus', desc: 'Pastikan rumus utuh, tidak tertimpa angka manual, bebas #REF! atau spasi typo SUMIFS.' },
  { step: 3, title: 'Telusuri H-1 → H', desc: 'Cek berurutan: SO H-1, In/TITO, Process, Waste Sortir/Retur, dan SO hari H.' },
  { step: 4, title: '5 Whys', desc: 'Tanya "Mengapa?" berulang sampai ketemu akar sistemik/kebiasaan.' },
  { step: 5, title: 'Solusi & Pencegahan', desc: 'Pisahkan perbaikan angka hari ini dengan edukasi/pencegahan ke depan.' },
];

export const WORKED_EXAMPLES: Array<{
  title: string;
  tab: IssueTabKey;
  symptoms: string;
  dataSnapshot: string;
  whys: string[];
  rootCauseCategory: RootCauseCategory;
  rootCauseSummary: string;
  solution: string;
  keyTakeaway: string;
}> = [
  {
    title: 'Selisih Palsu karena Koma Desimal di Daily SO',
    tab: 'DAILY_SO',
    symptoms: 'Variance Semangka Tgl 15 Overuse padahal stok fisik normal.',
    dataSnapshot: 'SO Tgl 15 tertulis "9,85" → terbaca 0 di rumus',
    whys: [
      'Variance melonjak karena stok akhir terbaca 0 kg.',
      'Stok akhir terbaca 0 karena format teks "9,85".',
      'Spreadsheet memakai titik (.) sebagai pemisah desimal.',
      'SK terbiasa mengetik koma di keyboard HP.',
    ],
    rootCauseCategory: 'UOM_KONVERSI',
    rootCauseSummary: 'Salah format desimal (koma vs titik) di Daily SO.',
    solution: 'Adjust jadi 9.85 dan ingatkan SK memakai titik.',
    keyTakeaway: 'Jika angka terlihat ada tetapi dihitung 0, cek koma, spasi, atau format teks.',
  },
];