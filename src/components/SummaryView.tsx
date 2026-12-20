import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  History,
  RefreshCw,
  Search,
  Upload,
} from 'lucide-react';
import { type ChangeEvent, useMemo, useRef, useState } from 'react';
import { FIELD_LIMITS, formatScoreValue, GROUP_ORDER, roundScore, TOTAL_ELEMENTS } from '../data/elements.ts';
import { SMK2_PRESETS_2025 } from '../data/smk2Presets2025.ts';
import type {
  ElementGroup,
  SavedReviewRecord,
  ScoringRubricRow,
  Smk2Element,
  Smk2GroupMeta,
} from '../types/smk2.ts';
import { InstitutionalLogoStrip } from './BrandLogos.tsx';
import { ReviewResultView } from './ReviewResultView.tsx';

function formatReviewDate(date?: Date | string): string {
  if (!date) return '—';
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

interface SummaryViewProps {
  elements: Smk2Element[];
  groups: Smk2GroupMeta[];
  reviews: SavedReviewRecord[];
  onOpenElement: (elementId: string) => void;
  onUpdateGroupLabel: (groupId: ElementGroup, label: string) => Promise<void>;
  onImportElements: (
    updates: Array<{
      code: string;
      title?: string;
      criteria?: string;
      scoringRubric?: ScoringRubricRow[];
      maxScore?: number;
    }>
  ) => Promise<void>;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i += 1;
      row.push(cell);
      if (row.some((c) => c.trim().length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim().length > 0)) rows.push(row);
  return rows;
}

export function SummaryView({
  elements,
  groups,
  reviews,
  onOpenElement,
  onUpdateGroupLabel,
  onImportElements,
}: SummaryViewProps) {
  const [groupFilter, setGroupFilter] = useState<'ALL' | ElementGroup>('ALL');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'reviewed' | 'unreviewed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingGroup, setEditingGroup] = useState<ElementGroup | null>(null);
  const [groupDraft, setGroupDraft] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [confirmSync2025, setConfirmSync2025] = useState(false);
  const [isSyncing2025, setIsSyncing2025] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const groupLabelMap = useMemo(() => {
    const map = new Map<ElementGroup, string>();
    groups.forEach((g) => map.set(g.groupId, g.label));
    return map;
  }, [groups]);

  const { latestReviewMap, reviewCountMap } = useMemo(() => {
    const latest = new Map<string, SavedReviewRecord>();
    const counts = new Map<string, number>();
    for (const r of reviews) {
      counts.set(r.elementId, (counts.get(r.elementId) ?? 0) + 1);
      const existing = latest.get(r.elementId);
      const rTime = r.createdAt instanceof Date ? r.createdAt.getTime() : new Date(r.createdAt).getTime();
      const eTime = existing
        ? existing.createdAt instanceof Date
          ? existing.createdAt.getTime()
          : new Date(existing.createdAt).getTime()
        : -Infinity;
      if (!existing || (Number.isFinite(rTime) && rTime > eTime)) {
        latest.set(r.elementId, r);
      }
    }
    return { latestReviewMap: latest, reviewCountMap: counts };
  }, [reviews]);

  const selectedReview = useMemo(
    () => reviews.find((r) => r.id === selectedReviewId) ?? null,
    [reviews, selectedReviewId]
  );

  const stats = useMemo(() => {
    let configured = 0;
    let reviewed = 0;
    let totalMaxAll = 0;
    let totalMaxReviewed = 0;
    let totalEstimated = 0;

    for (const el of elements) {
      totalMaxAll += el.maxScore;
      if (el.isConfigured) configured += 1;
      if (typeof el.lastScore === 'number') {
        reviewed += 1;
        totalMaxReviewed += el.maxScore;
        totalEstimated += el.lastScore;
      }
    }
    const overallPct =
      totalMaxReviewed > 0 ? Math.round((totalEstimated / totalMaxReviewed) * 1000) / 10 : 0;

    return {
      configured,
      reviewed,
      totalMaxAll: roundScore(totalMaxAll),
      totalMaxReviewed: roundScore(totalMaxReviewed),
      totalEstimated: roundScore(totalEstimated),
      overallPct,
    };
  }, [elements]);

  const groupSummaries = useMemo(() => {
    return groups.map((g) => {
      const items = elements.filter((e) => e.group === g.groupId);
      const configured = items.filter((e) => e.isConfigured).length;
      const reviewedItems = items.filter((e) => typeof e.lastScore === 'number');
      const maxReviewed = reviewedItems.reduce((acc, e) => acc + e.maxScore, 0);
      const scoreSum = reviewedItems.reduce((acc, e) => acc + (e.lastScore ?? 0), 0);
      const pct = maxReviewed > 0 ? Math.round((scoreSum / maxReviewed) * 1000) / 10 : 0;
      return {
        ...g,
        configured,
        reviewed: reviewedItems.length,
        scoreSum: roundScore(scoreSum),
        maxReviewed: roundScore(maxReviewed),
        pct,
      };
    });
  }, [elements, groups]);

  const filteredElements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return elements.filter((el) => {
      if (groupFilter !== 'ALL' && el.group !== groupFilter) return false;
      const isReviewed = typeof el.lastScore === 'number' || latestReviewMap.has(el.elementId);
      if (reviewFilter === 'reviewed' && !isReviewed) return false;
      if (reviewFilter === 'unreviewed' && isReviewed) return false;
      if (q) {
        return (
          el.code.toLowerCase().includes(q) ||
          el.title.toLowerCase().includes(q) ||
          el.criteria.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [elements, groupFilter, reviewFilter, searchQuery, latestReviewMap]);

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const data = elements.map((el) => ({
      code: el.code,
      group: el.group,
      title: el.title,
      criteria: el.criteria,
      scoringRubric: el.scoringRubric,
      maxScore: el.maxScore,
      lastScore: el.lastScore ?? null,
      lastStatus: el.lastStatus ?? null,
    }));
    triggerDownload(
      'rubrik-smk2-ipp-kalteng-1.json',
      JSON.stringify(data, null, 2),
      'application/json'
    );
    setFeedback({ type: 'ok', text: 'File JSON rubrik 97 elemen berhasil diunduh.' });
  };

  const handleExportCsv = () => {
    const header = ['code', 'title', 'maxScore', 'criteria', 'lastScore', 'lastStatus'];
    const lines = [
      header.join(','),
      ...elements.map((el) =>
        [
          escapeCsvCell(el.code),
          escapeCsvCell(el.title),
          escapeCsvCell(el.maxScore),
          escapeCsvCell(el.criteria),
          escapeCsvCell(el.lastScore ?? ''),
          escapeCsvCell(el.lastStatus ?? ''),
        ].join(',')
      ),
    ];
    triggerDownload('rubrik-smk2-ipp-kalteng-1.csv', lines.join('\n'), 'text/csv;charset=utf-8');
    setFeedback({ type: 'ok', text: 'File CSV rubrik 97 elemen berhasil diunduh.' });
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFeedback(null);
    setIsImporting(true);

    try {
      const text = await file.text();
      let updates: Array<{
        code: string;
        title?: string;
        criteria?: string;
        scoringRubric?: ScoringRubricRow[];
        maxScore?: number;
      }> = [];

      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) throw new Error('Format JSON harus berupa array daftar elemen.');
        updates = parsed
          .filter((item) => item && typeof item.code === 'string')
          .map((item) => ({
            code: String(item.code).trim(),
            title: typeof item.title === 'string' ? item.title.slice(0, FIELD_LIMITS.titleMax) : undefined,
            criteria:
              typeof item.criteria === 'string' ? item.criteria.slice(0, FIELD_LIMITS.criteriaMax) : undefined,
            scoringRubric: Array.isArray(item.scoringRubric)
              ? item.scoringRubric.slice(0, FIELD_LIMITS.rubricRowsMax)
              : undefined,
            maxScore: typeof item.maxScore === 'number' ? item.maxScore : undefined,
          }));
      } else {
        const rows = parseCsvRows(text);
        if (rows.length < 2) throw new Error('File CSV kosong atau hanya berisi header.');
        const header = rows[0].map((h) => h.trim().toLowerCase());
        const codeIdx = header.indexOf('code');
        const titleIdx = header.indexOf('title');
        const maxIdx = header.indexOf('maxscore');
        const critIdx = header.indexOf('criteria');
        if (codeIdx < 0) throw new Error('CSV harus memiliki kolom header "code".');

        updates = rows.slice(1).map((r) => ({
          code: (r[codeIdx] ?? '').trim(),
          title: titleIdx >= 0 ? (r[titleIdx] ?? '').trim().slice(0, FIELD_LIMITS.titleMax) : undefined,
          criteria: critIdx >= 0 ? (r[critIdx] ?? '').slice(0, FIELD_LIMITS.criteriaMax) : undefined,
          maxScore:
            maxIdx >= 0 && r[maxIdx]?.trim()
              ? Number(r[maxIdx].trim().replace(',', '.'))
              : undefined,
        }));
      }

      if (updates.length === 0) {
        throw new Error('Tidak ada baris elemen valid yang ditemukan.');
      }

      await onImportElements(updates);
      setFeedback({ type: 'ok', text: `Berhasil mengimpor ${updates.length} baris konfigurasi elemen.` });
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal membaca file impor.',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleSaveGroupEdit = async (groupId: ElementGroup) => {
    const trimmed = groupDraft.trim();
    if (!trimmed) return;
    await onUpdateGroupLabel(groupId, trimmed.slice(0, FIELD_LIMITS.groupLabelMax));
    setEditingGroup(null);
    setFeedback({ type: 'ok', text: `Nama Kelompok ${groupId} diperbarui.` });
  };

  const handleApplyStandards2025 = async () => {
    setFeedback(null);
    setIsSyncing2025(true);
    try {
      const updates = Object.entries(SMK2_PRESETS_2025).map(([elementId, preset]) => ({
        code: elementId.replaceAll('-', '.'),
        title: preset.title,
        criteria: preset.criteria,
        maxScore: preset.maxScore,
        scoringRubric: preset.scoringRubric.map((row) => ({ ...row })),
      }));
      await onImportElements(updates);
      setConfirmSync2025(false);
      setFeedback({
        type: 'ok',
        text: `Standar SMK2 2025 & Nilai Max DJK (total 100) diterapkan ke ${updates.length} elemen (riwayat review tetap terjaga).`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menerapkan standar SMK2 2025.',
      });
    } finally {
      setIsSyncing2025(false);
    }
  };

  if (selectedReview) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-5">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedReviewId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke ringkasan 97 elemen
          </button>
          <button
            type="button"
            onClick={() => {
              const targetElementId = selectedReview.elementId;
              setSelectedReviewId(null);
              onOpenElement(targetElementId);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-800 cursor-pointer"
          >
            Buka ruang kerja elemen {selectedReview.elementCode}
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>

        <ReviewResultView
          elementCode={selectedReview.elementCode}
          elementTitle={selectedReview.elementTitle}
          groupLabel={
            groupLabelMap.get(selectedReview.elementGroup) ??
            `Kelompok ${selectedReview.elementGroup}`
          }
          maxScore={selectedReview.maxScore}
          result={selectedReview}
          reviewedAtLabel={formatReviewDate(selectedReview.createdAt)}
          attachmentName={selectedReview.attachmentName}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <InstitutionalLogoStrip compact />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-3">
            Ringkasan 97 Elemen SMK2
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pantau kelengkapan kriteria, progres review per kelompok (A–E), serta ekspor atau impor rubrik massal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            disabled={isSyncing2025}
            onClick={() => setConfirmSync2025((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing2025 ? 'animate-spin' : ''}`} />
            {isSyncing2025 ? 'Menyinkronkan...' : 'Muat Ulang Standar 2025'}
          </button>
          <button
            type="button"
            disabled={isImporting}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            {isImporting ? 'Mengimpor...' : 'Impor JSON / CSV'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Ekspor CSV
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Ekspor JSON
          </button>
        </div>
      </div>

      {confirmSync2025 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs px-4 py-3 rounded-lg border bg-amber-50 text-amber-900 border-amber-200">
          <div className="flex items-start gap-2 max-w-2xl">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              Perbarui judul, kriteria penilaian, <strong>Nilai Max DJK (total 100)</strong>, dan
              bobot/deskripsi rubrik seluruh 97 elemen ke data PDF <strong>Standar SMK2 2025</strong>?
              Riwayat hasil review tidak akan dihapus.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isSyncing2025}
              onClick={() => setConfirmSync2025(false)}
              className="px-3 py-1.5 rounded-md border border-amber-300 bg-white text-amber-900 font-medium hover:bg-amber-100 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isSyncing2025}
              onClick={handleApplyStandards2025}
              className="px-3 py-1.5 rounded-md bg-red-700 text-white font-semibold hover:bg-red-800 cursor-pointer disabled:opacity-60"
            >
              {isSyncing2025 ? 'Menerapkan...' : 'Terapkan ke 97 Elemen'}
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-center gap-2 text-xs px-4 py-3 rounded-lg border ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Total Elemen</div>
          <div className="text-3xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
            {TOTAL_ELEMENTS}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            Total skor maks. elemen {formatScoreValue(stats.totalMaxAll)}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Kriteria Terisi</div>
          <div className="text-3xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
            {stats.configured}
            <span className="text-base text-slate-400 font-normal">/{TOTAL_ELEMENTS}</span>
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {Math.round((stats.configured / TOTAL_ELEMENTS) * 100)}% siap direview
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Sudah Direview</div>
          <div className="text-3xl font-semibold font-mono tabular-nums text-slate-900 mt-1">
            {stats.reviewed}
            <span className="text-base text-slate-400 font-normal">/{TOTAL_ELEMENTS}</span>
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {TOTAL_ELEMENTS - stats.reviewed} belum dinilai
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Estimasi Skor Terreview</div>
          <div className="text-3xl font-semibold font-mono tabular-nums text-red-700 mt-1">
            {stats.reviewed > 0 ? `${stats.overallPct}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {stats.reviewed > 0
              ? `${stats.totalEstimated} / ${stats.totalMaxReviewed}`
              : 'Belum ada skor'}
          </div>
        </div>
      </div>

      {/* Group A–E Breakdown */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Progres per Kelompok (A–E)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Klik ikon edit untuk menyesuaikan nama resmi setiap kelompok sesuai pedoman audit SMK2.
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {groupSummaries.map((g) => (
            <div
              key={g.groupId}
              className="px-6 py-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3 min-w-[240px] flex-1">
                <span className="font-mono font-semibold text-xs text-red-700 w-7">
                  {g.groupId}
                </span>
                {editingGroup === g.groupId ? (
                  <div className="flex items-center gap-2 flex-1 max-w-sm">
                    <input
                      type="text"
                      value={groupDraft}
                      onChange={(e) => setGroupDraft(e.target.value)}
                      maxLength={FIELD_LIMITS.groupLabelMax}
                      className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveGroupEdit(g.groupId)}
                      className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded cursor-pointer"
                      aria-label="Simpan nama kelompok"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{g.label}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGroup(g.groupId);
                        setGroupDraft(g.label);
                      }}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                      aria-label={`Ubah nama ${g.label}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-6 text-xs text-slate-600 tabular-nums shrink-0">
                <span>
                  {g.configured}/{g.count} kriteria
                </span>
                <span>
                  {g.reviewed}/{g.count} direview
                </span>
                <span className="font-mono w-24 text-right text-slate-900 font-medium">
                  {g.reviewed > 0 ? `${g.scoreSum}/${g.maxReviewed}` : '—'}
                </span>
                <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                  <div
                    className={`h-full ${
                      g.pct >= 75 ? 'bg-emerald-600' : g.pct >= 60 ? 'bg-amber-500' : 'bg-rose-600'
                    }`}
                    style={{ width: `${g.pct}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full 97-Element Data Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['ALL', ...GROUP_ORDER] as Array<'ALL' | ElementGroup>).map((tab) => {
                const label =
                  tab === 'ALL'
                    ? 'Semua komponen (A–E)'
                    : `${tab}. ${groups.find((g) => g.groupId === tab)?.label ?? ''}`;
                return (
                  <button
                    key={tab}
                    type="button"
                    title={label}
                    onClick={() => setGroupFilter(tab)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      groupFilter === tab
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {tab === 'ALL' ? 'Semua' : tab}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg" role="tablist" aria-label="Filter status review">
              {(
                [
                  { id: 'all', label: 'Semua Status' },
                  { id: 'reviewed', label: `Sudah Direview (${stats.reviewed})` },
                  { id: 'unreviewed', label: `Belum (${TOTAL_ELEMENTS - stats.reviewed})` },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={reviewFilter === opt.id}
                  onClick={() => setReviewFilter(opt.id)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    reviewFilter === opt.id
                      ? 'bg-white text-red-700 shadow-sm'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari elemen..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-semibold text-slate-500">
                <th className="py-2.5 px-6 w-24">Kode</th>
                <th className="py-2.5 px-4">Judul Elemen</th>
                <th className="py-2.5 px-4 w-28">Kriteria</th>
                <th className="py-2.5 px-4 w-20 text-right">Maks.</th>
                <th className="py-2.5 px-4 w-28 text-right">Skor AI</th>
                <th className="py-2.5 px-4 w-32">Status</th>
                <th className="py-2.5 px-6 w-52 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredElements.map((el) => {
                const latestReview = latestReviewMap.get(el.elementId);
                const reviewCount = reviewCountMap.get(el.elementId) ?? 0;
                return (
                  <tr key={el.elementId} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-6 font-mono font-semibold text-slate-800 tabular-nums">
                      {el.code}
                    </td>
                    <td className="py-2.5 px-4 text-slate-900 font-medium max-w-xs truncate" title={el.title}>
                      {el.title}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {el.isConfigured ? 'Terisi' : 'Belum diisi'}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600">
                      {formatScoreValue(el.maxScore)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                      {typeof el.lastScore === 'number'
                        ? `${formatScoreValue(el.lastScore)} (${el.lastPercentage ?? Math.round((el.lastScore / el.maxScore) * 100)}%)`
                        : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">
                      {el.lastStatus || 'Belum direview'}
                    </td>
                    <td className="py-2.5 px-6 text-right">
                      <div className="inline-flex items-center justify-end gap-2.5">
                        {latestReview && (
                          <button
                            type="button"
                            onClick={() => setSelectedReviewId(latestReview.id)}
                            title={`Lihat analisa terakhir ${el.code} (${formatReviewDate(latestReview.createdAt)}${reviewCount > 1 ? ` · ${reviewCount} riwayat` : ''})`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <History className="w-3.5 h-3.5" />
                            Analisa Terakhir
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenElement(el.elementId)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:text-red-800 cursor-pointer whitespace-nowrap"
                        >
                          Buka
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredElements.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 px-6 text-center text-xs text-slate-500">
                    {reviewFilter === 'reviewed'
                      ? 'Belum ada elemen yang direview pada filter ini.'
                      : 'Tidak ada elemen yang cocok dengan filter yang dipilih.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
