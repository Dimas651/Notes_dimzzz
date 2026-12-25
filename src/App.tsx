import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Download,
  Layers,
  Pin,
  Plus,
  Search,
  Store,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ANALYSIS_STEPS,
  SYSTEM_MODULES_GUIDE,
  WORKED_EXAMPLES,
} from './data/analystGuide';
import {
  INVESTIGATION_CHECKLIST,
  ISSUE_TAB_LABEL,
  NOTE_CATEGORY_LABEL,
  ROOT_CAUSE_LABEL,
  type CaseBreakdown,
  type IssueSeverity,
  type IssueStatus,
  type IssueTabKey,
  type LearningNote,
  type MasteryLevel,
  type NoteCategory,
  type RootCauseCategory,
  type StoreIssue,
  type StoreNote,
} from './types/notes';

type Tab = 'NOTES' | 'STORES' | 'CASES' | 'SYSTEM';

const STORAGE_KEY = 'da_notes_workspace_v1';

interface WorkspaceData {
  notes: LearningNote[];
  stores: StoreNote[];
  cases: CaseBreakdown[];
}

function loadData(): WorkspaceData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { notes: [], stores: [], cases: [] };
    const parsed = JSON.parse(raw) as Partial<WorkspaceData>;
    return {
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      stores: Array.isArray(parsed.stores) ? parsed.stores : [],
      cases: Array.isArray(parsed.cases) ? parsed.cases : [],
    };
  } catch {
    return { notes: [], stores: [], cases: [] };
  }
}

const uid = (p: string) =>
  `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export default function App() {
  const [data, setData] = useState<WorkspaceData>(loadData);
  const [tab, setTab] = useState<Tab>('NOTES');
  const [search, setSearch] = useState('');

  // Form states
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCat, setNoteCat] = useState<NoteCategory>('VARIANCE');
  const [noteMastery, setNoteMastery] = useState<MasteryLevel>('BARU');
  const [noteTags, setNoteTags] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const [storeName, setStoreName] = useState('');
  const [storeRegion, setStoreRegion] = useState('');
  const [storePic, setStorePic] = useState('');
  const [storeChar, setStoreChar] = useState('');
  const [activeStoreId, setActiveStoreId] = useState<string>('');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueTab, setIssueTab] = useState<IssueTabKey>('VARIANCE');
  const [issueSeverity, setIssueSeverity] = useState<IssueSeverity>('SEDANG');
  const [issueStatus, setIssueStatus] = useState<IssueStatus>('TERBUKA');
  const [issueDetail, setIssueDetail] = useState('');

  const [caseTitle, setCaseTitle] = useState('');
  const [caseStore, setCaseStore] = useState('');
  const [caseTab, setCaseTab] = useState<IssueTabKey>('VARIANCE');
  const [caseSymptoms, setCaseSymptoms] = useState('');
  const [caseSnapshot, setCaseSnapshot] = useState('');
  const [caseChecks, setCaseChecks] = useState<string[]>([]);
  const [caseWhys, setCaseWhys] = useState(['', '', '', '', '']);
  const [caseRootCat, setCaseRootCat] =
    useState<RootCauseCategory>('HUMAN_ERROR');
  const [caseRoot, setCaseRoot] = useState('');
  const [caseSolution, setCaseSolution] = useState('');
  const [caseTakeaway, setCaseTakeaway] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const activeStore =
    data.stores.find((s) => s.id === activeStoreId) || data.stores[0] || null;

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...data.notes]
      .filter(
        (n) =>
          !q ||
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q) ||
          n.tags.some((t) => t.toLowerCase().includes(q))
      )
      .sort(
        (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt
      );
  }, [data.notes, search]);

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    const item: LearningNote = {
      id: uid('note'),
      title: noteTitle.trim(),
      category: noteCat,
      content: noteContent.trim(),
      mastery: noteMastery,
      pinned: false,
      tags: noteTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 10),
      updatedAt: Date.now(),
    };
    setData((prev) => ({ ...prev, notes: [item, ...prev.notes] }));
    setNoteTitle('');
    setNoteTags('');
    setNoteContent('');
  };

  const addStore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName.trim()) return;
    const st: StoreNote = {
      id: uid('store'),
      storeName: storeName.trim(),
      region: storeRegion.trim(),
      picName: storePic.trim(),
      characteristics: storeChar.trim(),
      generalNotes: '',
      issues: [],
      updatedAt: Date.now(),
    };
    setData((prev) => ({ ...prev, stores: [...prev.stores, st] }));
    setActiveStoreId(st.id);
    setStoreName('');
    setStoreRegion('');
    setStorePic('');
    setStoreChar('');
  };

  const addIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStore || !issueTitle.trim()) return;
    const issue: StoreIssue = {
      id: uid('issue'),
      title: issueTitle.trim(),
      tab: issueTab,
      incidentDate: new Date().toISOString().slice(0, 10),
      severity: issueSeverity,
      status: issueStatus,
      chronology: issueDetail.trim(),
      rootCause: '',
      solution: '',
      updatedAt: Date.now(),
    };
    setData((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.id === activeStore.id
          ? { ...s, issues: [issue, ...s.issues], updatedAt: Date.now() }
          : s
      ),
    }));
    setIssueTitle('');
    setIssueDetail('');
  };

  const addCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseTitle.trim()) return;
    const item: CaseBreakdown = {
      id: uid('case'),
      title: caseTitle.trim(),
      storeName: caseStore.trim(),
      tab: caseTab,
      confidence: 'HIPOTESIS',
      symptoms: caseSymptoms.trim(),
      dataSnapshot: caseSnapshot.trim(),
      checklist: caseChecks,
      whys: caseWhys.map((w) => w.trim()),
      rootCauseCategory: caseRootCat,
      rootCauseSummary: caseRoot.trim(),
      solution: caseSolution.trim(),
      keyTakeaway: caseTakeaway.trim(),
      updatedAt: Date.now(),
    };
    setData((prev) => ({ ...prev, cases: [item, ...prev.cases] }));
    setCaseTitle('');
    setCaseStore('');
    setCaseSymptoms('');
    setCaseSnapshot('');
    setCaseChecks([]);
    setCaseWhys(['', '', '', '', '']);
    setCaseRoot('');
    setCaseSolution('');
    setCaseTakeaway('');
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `da-notes-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as WorkspaceData;
        setData({
          notes: Array.isArray(parsed.notes) ? parsed.notes : [],
          stores: Array.isArray(parsed.stores) ? parsed.stores : [],
          cases: Array.isArray(parsed.cases) ? parsed.cases : [],
        });
      } catch {
        // Ignore invalid JSON
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-20 bg-slate-950 text-white px-4 py-3 border-b border-slate-800">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-sm sm:text-base font-bold">
            Data Analyst Notes &amp; Case Lab
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportJson}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Backup JSON
            </button>
            <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" /> Import
              <input
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => importJson(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-4">
        {/* Nav */}
        <div className="flex gap-1.5 overflow-x-auto bg-white p-1.5 rounded-2xl border border-slate-200">
          {[
            { id: 'NOTES' as const, label: `Catatan (${data.notes.length})`, icon: BookOpen },
            { id: 'STORES' as const, label: `Store (${data.stores.length})`, icon: Store },
            { id: 'CASES' as const, label: `Bedah Kasus (${data.cases.length})`, icon: Compass },
            { id: 'SYSTEM' as const, label: 'Peta Sistem', icon: Layers },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex-1 min-w-fit px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
                tab === id
                  ? 'bg-slate-950 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {/* NOTES */}
        {tab === 'NOTES' && (
          <div className="space-y-4">
            <form
              onSubmit={addNote}
              className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Judul catatan belajar..."
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <select
                  value={noteCat}
                  onChange={(e) => setNoteCat(e.target.value as NoteCategory)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                >
                  {(Object.keys(NOTE_CATEGORY_LABEL) as NoteCategory[]).map((c) => (
                    <option key={c} value={c}>
                      {NOTE_CATEGORY_LABEL[c]}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={4}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Tulis catatan, rumus, pola anomali..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
              />
              <div className="flex flex-wrap gap-2 items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  <input
                    value={noteTags}
                    onChange={(e) => setNoteTags(e.target.value)}
                    placeholder="Tag (pisahkan koma)"
                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs"
                  />
                  <select
                    value={noteMastery}
                    onChange={(e) => setNoteMastery(e.target.value as MasteryLevel)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold"
                  >
                    <option value="BARU">Baru Dipelajari</option>
                    <option value="LATIHAN">Perlu Latihan</option>
                    <option value="PAHAM">Sudah Paham</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Simpan Catatan
                </button>
              </div>
            </form>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari catatan..."
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredNotes.map((n) => (
                <article
                  key={n.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 mr-1.5">
                        {NOTE_CATEGORY_LABEL[n.category]}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">
                        {n.mastery}
                      </span>
                      <h3 className="text-sm font-bold mt-1">{n.title}</h3>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setData((prev) => ({
                            ...prev,
                            notes: prev.notes.map((x) =>
                              x.id === n.id ? { ...x, pinned: !x.pinned } : x
                            ),
                          }))
                        }
                        className={`p-1.5 rounded-lg border ${
                          n.pinned ? 'bg-amber-100 border-amber-300' : 'border-slate-200'
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setData((prev) => ({
                            ...prev,
                            notes: prev.notes.filter((x) => x.id !== n.id),
                          }))
                        }
                        className="p-1.5 rounded-lg border border-slate-200 text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 whitespace-pre-wrap">{n.content}</p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* STORES */}
        {tab === 'STORES' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 space-y-3">
              <form
                onSubmit={addStore}
                className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2"
              >
                <h2 className="text-xs font-bold uppercase text-slate-500">
                  Tambah Store
                </h2>
                <input
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Nama Store"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={storeRegion}
                    onChange={(e) => setStoreRegion(e.target.value)}
                    placeholder="Region"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    value={storePic}
                    onChange={(e) => setStorePic(e.target.value)}
                    placeholder="PIC / SK"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  value={storeChar}
                  onChange={(e) => setStoreChar(e.target.value)}
                  placeholder="Karakteristik / kebiasaan input..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-slate-950 text-white text-xs font-bold"
                >
                  + Simpan Store
                </button>
              </form>

              <div className="space-y-1.5">
                {data.stores.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStoreId(s.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl border text-xs font-bold ${
                      activeStore?.id === s.id
                        ? 'bg-slate-950 text-white border-slate-950'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div>{s.storeName}</div>
                    <div className="text-[11px] font-normal opacity-75">
                      {s.issues.length} masalah tercatat
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              {activeStore ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-base font-bold">{activeStore.storeName}</h2>
                      <p className="text-xs text-slate-500">
                        {[activeStore.region, activeStore.picName]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      {activeStore.characteristics && (
                        <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-2 mt-2">
                          {activeStore.characteristics}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setData((prev) => ({
                          ...prev,
                          stores: prev.stores.filter((x) => x.id !== activeStore.id),
                        }))
                      }
                      className="p-1.5 rounded-lg border border-red-200 text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <form
                    onSubmit={addIssue}
                    className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2"
                  >
                    <input
                      value={issueTitle}
                      onChange={(e) => setIssueTitle(e.target.value)}
                      placeholder="Catat masalah baru di store ini..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        value={issueTab}
                        onChange={(e) => setIssueTab(e.target.value as IssueTabKey)}
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        {(Object.keys(ISSUE_TAB_LABEL) as IssueTabKey[]).map((t) => (
                          <option key={t} value={t}>
                            {ISSUE_TAB_LABEL[t]}
                          </option>
                        ))}
                      </select>
                      <select
                        value={issueSeverity}
                        onChange={(e) => setIssueSeverity(e.target.value as IssueSeverity)}
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        <option value="RENDAH">Rendah</option>
                        <option value="SEDANG">Sedang</option>
                        <option value="TINGGI">Tinggi</option>
                      </select>
                      <select
                        value={issueStatus}
                        onChange={(e) => setIssueStatus(e.target.value as IssueStatus)}
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                      >
                        <option value="TERBUKA">Terbuka</option>
                        <option value="DIPANTAU">Dipantau</option>
                        <option value="SELESAI">Selesai</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      value={issueDetail}
                      onChange={(e) => setIssueDetail(e.target.value)}
                      placeholder="Kronologi / bukti..."
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
                    >
                      + Log Masalah
                    </button>
                  </form>

                  <div className="space-y-2">
                    {activeStore.issues.map((it) => (
                      <div
                        key={it.id}
                        className="border border-slate-200 rounded-xl p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between gap-2">
                          <span className="font-bold">{it.title}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100">
                            {it.status} · {it.severity}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {ISSUE_TAB_LABEL[it.tab]} · {it.incidentDate}
                        </div>
                        {it.chronology && <p className="text-slate-700">{it.chronology}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-xs text-slate-500">
                  Tambahkan store terlebih dahulu.
                </div>
              )}
            </div>
          </div>
        )}

        {/* CASES (5 WHYS) */}
        {tab === 'CASES' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              {ANALYSIS_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="bg-white border border-slate-200 rounded-xl p-3 space-y-1"
                >
                  <div className="text-[11px] font-bold text-blue-700">
                    Langkah {s.step}
                  </div>
                  <div className="text-xs font-bold">{s.title}</div>
                  <p className="text-[11px] text-slate-600">{s.desc}</p>
                </div>
              ))}
            </div>

            <form
              onSubmit={addCase}
              className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-sm font-bold">Worksheet Bedah Kasus (5 Whys)</h2>
                <button
                  type="button"
                  onClick={() => {
                    const ex = WORKED_EXAMPLES[0];
                    setCaseTitle(`[Latihan] ${ex.title}`);
                    setCaseTab(ex.tab);
                    setCaseSymptoms(ex.symptoms);
                    setCaseSnapshot(ex.dataSnapshot);
                    setCaseWhys([
                      ex.whys[0] || '',
                      ex.whys[1] || '',
                      ex.whys[2] || '',
                      ex.whys[3] || '',
                      ex.whys[4] || '',
                    ]);
                    setCaseRootCat(ex.rootCauseCategory);
                    setCaseRoot(ex.rootCauseSummary);
                    setCaseSolution(ex.solution);
                    setCaseTakeaway(ex.keyTakeaway);
                  }}
                  className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg"
                >
                  Muat Contoh Kasus
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={caseTitle}
                  onChange={(e) => setCaseTitle(e.target.value)}
                  placeholder="Judul kasus..."
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  value={caseStore}
                  onChange={(e) => setCaseStore(e.target.value)}
                  placeholder="Store (opsional)"
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <select
                  value={caseTab}
                  onChange={(e) => setCaseTab(e.target.value as IssueTabKey)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                >
                  {(Object.keys(ISSUE_TAB_LABEL) as IssueTabKey[]).map((t) => (
                    <option key={t} value={t}>
                      {ISSUE_TAB_LABEL[t]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <textarea
                  rows={2}
                  value={caseSymptoms}
                  onChange={(e) => setCaseSymptoms(e.target.value)}
                  placeholder="Gejala awal..."
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <textarea
                  rows={2}
                  value={caseSnapshot}
                  onChange={(e) => setCaseSnapshot(e.target.value)}
                  placeholder="Data/angka kunci..."
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {INVESTIGATION_CHECKLIST.map((ck) => (
                  <label
                    key={ck.id}
                    className="flex items-start gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5"
                  >
                    <input
                      type="checkbox"
                      checked={caseChecks.includes(ck.id)}
                      onChange={() =>
                        setCaseChecks((prev) =>
                          prev.includes(ck.id)
                            ? prev.filter((x) => x !== ck.id)
                            : [...prev, ck.id]
                        )
                      }
                    />
                    <span>{ck.label}</span>
                  </label>
                ))}
              </div>
              <div className="space-y-1.5">
                {caseWhys.map((w, i) => (
                  <input
                    key={i}
                    value={w}
                    onChange={(e) =>
                      setCaseWhys((prev) =>
                        prev.map((x, idx) => (idx === i ? e.target.value : x))
                      )
                    }
                    placeholder={`Why ${i + 1}: Mengapa ini terjadi?`}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={caseRootCat}
                  onChange={(e) =>
                    setCaseRootCat(e.target.value as RootCauseCategory)
                  }
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                >
                  {(Object.keys(ROOT_CAUSE_LABEL) as RootCauseCategory[]).map(
                    (rc) => (
                      <option key={rc} value={rc}>
                        {ROOT_CAUSE_LABEL[rc]}
                      </option>
                    )
                  )}
                </select>
                <input
                  value={caseRoot}
                  onChange={(e) => setCaseRoot(e.target.value)}
                  placeholder="Kesimpulan akar masalah..."
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <textarea
                  rows={2}
                  value={caseSolution}
                  onChange={(e) => setCaseSolution(e.target.value)}
                  placeholder="Solusi & pencegahan..."
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <textarea
                  rows={2}
                  value={caseTakeaway}
                  onChange={(e) => setCaseTakeaway(e.target.value)}
                  placeholder="Key takeaway / pelajaran..."
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Simpan Bedah Kasus
              </button>
            </form>

            {data.cases.map((c) => (
              <article
                key={c.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2 text-xs"
              >
                <div className="flex justify-between">
                  <div>
                    <h3 className="text-sm font-bold">{c.title}</h3>
                    <div className="text-slate-500">
                      {c.storeName ? `${c.storeName} · ` : ''}
                      {ISSUE_TAB_LABEL[c.tab]} · {ROOT_CAUSE_LABEL[c.rootCauseCategory]}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setData((prev) => ({
                        ...prev,
                        cases: prev.cases.filter((x) => x.id !== c.id),
                      }))
                    }
                    className="p-1.5 rounded-lg border border-slate-200 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {c.whys.some(Boolean) && (
                  <ol className="list-decimal pl-4 space-y-0.5 text-slate-700">
                    {c.whys.filter(Boolean).map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ol>
                )}
                {c.keyTakeaway && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2">
                    <strong>Pelajaran:</strong> {c.keyTakeaway}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {/* SYSTEM MAP */}
        {tab === 'SYSTEM' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SYSTEM_MODULES_GUIDE.map((m) => (
              <article
                key={m.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 space-y-2"
              >
                <h3 className="text-sm font-bold">{m.title}</h3>
                <p className="text-xs text-slate-700">{m.role}</p>
                <div className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-2">
                  <strong>Aturan:</strong> {m.rule}
                </div>
                <ul className="text-xs text-rose-800 list-disc pl-4 space-y-0.5">
                  {m.pitfalls.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}