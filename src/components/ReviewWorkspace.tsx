import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  FileUp,
  ListChecks,
  Loader2,
  Plus,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { type ChangeEvent, type DragEvent, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  calculateElementScoreFromWeight,
  DEFAULT_SMK2_RUBRIC,
  FIELD_LIMITS,
  formatScoreValue,
  getRubricMaxScale,
  parseNumericWeight,
} from '../data/elements.ts';
import type {
  ReportAttachment,
  ReportSourceType,
  ReviewAnalysisResult,
  ScoringRubricRow,
  Smk2Element,
  Smk2GroupMeta,
} from '../types/smk2.ts';
import { InstitutionalLogoStrip } from './BrandLogos.tsx';
import { ReviewResultView } from './ReviewResultView.tsx';

interface ReviewWorkspaceProps {
  elements: Smk2Element[];
  selectedElement: Smk2Element;
  groupMeta: Smk2GroupMeta;
  isAuthenticated: boolean;
  isSyncing: boolean;
  onSelectElement: (elementId: string) => void;
  onSaveCriteria: (
    element: Smk2Element,
    updates: {
      title: string;
      criteria: string;
      scoringRubric: ScoringRubricRow[];
      maxScore: number;
    }
  ) => Promise<void>;
  onReviewCompleted: (
    element: Smk2Element,
    result: ReviewAnalysisResult,
    meta: {
      title: string;
      criteria: string;
      scoringRubric: ScoringRubricRow[];
      maxScore: number;
      reportSourceType: ReportSourceType;
      attachmentName: string;
      reportExcerpt: string;
    }
  ) => Promise<void>;
  onSignInPrompt: () => void;
  onQuotaExceeded?: () => void;
}

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca file yang dipilih.'));
    reader.readAsDataURL(file);
  });
}

function rubricEquals(a: ScoringRubricRow[], b: ScoringRubricRow[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((row, i) => row.weight === b[i].weight && row.description === b[i].description);
}

export function ReviewWorkspace({
  elements,
  selectedElement,
  groupMeta,
  isAuthenticated,
  onSelectElement,
  onSaveCriteria,
  onReviewCompleted,
  onSignInPrompt,
  onQuotaExceeded,
}: ReviewWorkspaceProps) {
  const { getIdToken } = useAuth();
  const [titleDraft, setTitleDraft] = useState(selectedElement.title);
  const [criteriaDraft, setCriteriaDraft] = useState(selectedElement.criteria);
  const [rubricDraft, setRubricDraft] = useState<ScoringRubricRow[]>(
    selectedElement.scoringRubric.map((r) => ({ ...r }))
  );
  const [maxScoreDraft, setMaxScoreDraft] = useState(String(selectedElement.maxScore));
  const [isSavingCriteria, setIsSavingCriteria] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [criteriaError, setCriteriaError] = useState<string | null>(null);

  const [specialFocus, setSpecialFocus] = useState('');
  const [attachment, setAttachment] = useState<ReportAttachment | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStage, setAnalysisStage] = useState('');
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const progressTimerRef = useRef<number | null>(null);
  const [activeResult, setActiveResult] = useState<ReviewAnalysisResult | null>(null);
  const [resultMeta, setResultMeta] = useState<{
    elementCode: string;
    elementTitle: string;
    groupLabel: string;
    maxScore: number;
    reviewedAtLabel: string;
    attachmentName: string;
  } | null>(null);

  const resultSectionRef = useRef<HTMLDivElement | null>(null);

  const stopProgressTimer = () => {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopProgressTimer();
  }, []);

  const getStageLabel = (pct: number) => {
    if (pct < 20) return 'Menyiapkan dokumen dan kriteria elemen...';
    if (pct < 45) return 'Membaca isi, tabel, dan bukti visual laporan...';
    if (pct < 70) return 'Mencocokkan bukti terhadap kriteria & bobot penilaian...';
    if (pct < 90) return 'Mengevaluasi temuan kritis, inovasi & aspek kualitas...';
    if (pct < 100) return 'Menyusun ringkasan dan langkah remediasi...';
    return 'Analisis selesai.';
  };

  useEffect(() => {
    setTitleDraft(selectedElement.title);
    setCriteriaDraft(selectedElement.criteria);
    setRubricDraft(selectedElement.scoringRubric.map((r) => ({ ...r })));
    setMaxScoreDraft(String(selectedElement.maxScore));
    setSaveMessage(null);
    setCriteriaError(null);
    setAnalysisError(null);
    setActiveResult(null);
    setResultMeta(null);
  }, [selectedElement.elementId]);

  useEffect(() => {
    if (!activeResult) return;
    const raf = window.requestAnimationFrame(() => {
      resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeResult]);

  const parsedMaxScore = Number(maxScoreDraft);
  const rubricScaleMax = getRubricMaxScale(rubricDraft);
  const effectiveMaxScore =
    Number.isFinite(parsedMaxScore) && parsedMaxScore > 0
      ? parsedMaxScore
      : selectedElement.maxScore;

  const isDirty =
    titleDraft.trim() !== selectedElement.title ||
    criteriaDraft !== selectedElement.criteria ||
    !rubricEquals(rubricDraft, selectedElement.scoringRubric) ||
    (Number.isFinite(parsedMaxScore) && parsedMaxScore !== selectedElement.maxScore);

  const currentIdx = elements.findIndex((e) => e.elementId === selectedElement.elementId);
  const prevElement = currentIdx > 0 ? elements[currentIdx - 1] : null;
  const nextElement = currentIdx >= 0 && currentIdx < elements.length - 1 ? elements[currentIdx + 1] : null;

  const handleAddRubricRow = () => {
    if (rubricDraft.length >= FIELD_LIMITS.rubricRowsMax) return;
    setRubricDraft((prev) => [...prev, { weight: '', description: '' }]);
  };

  const handleUpdateRubricRow = (
    index: number,
    field: 'weight' | 'description',
    value: string
  ) => {
    setRubricDraft((prev) =>
      prev.map((row, idx) =>
        idx === index
          ? {
              ...row,
              [field]:
                field === 'weight'
                  ? value.slice(0, FIELD_LIMITS.rubricWeightMax)
                  : value.slice(0, FIELD_LIMITS.rubricDescMax),
            }
          : row
      )
    );
  };

  const handleRemoveRubricRow = (index: number) => {
    setRubricDraft((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleApplySmk2Template = () => {
    setRubricDraft(DEFAULT_SMK2_RUBRIC.map((row) => ({ ...row })));
  };

  const handleSave = async () => {
    setCriteriaError(null);
    setSaveMessage(null);
    const maxVal = Number(maxScoreDraft);
    if (!Number.isFinite(maxVal) || maxVal < FIELD_LIMITS.maxScoreMin || maxVal > FIELD_LIMITS.maxScoreMax) {
      setCriteriaError(`Skor maksimal harus antara ${FIELD_LIMITS.maxScoreMin} dan ${FIELD_LIMITS.maxScoreMax}.`);
      return;
    }
    if (!titleDraft.trim()) {
      setCriteriaError('Judul elemen tidak boleh kosong.');
      return;
    }
    const cleanRubric = rubricDraft
      .map((r) => ({ weight: r.weight.trim(), description: r.description.trim() }))
      .filter((r) => r.weight.length > 0);

    setIsSavingCriteria(true);
    try {
      await onSaveCriteria(selectedElement, {
        title: titleDraft.trim().slice(0, FIELD_LIMITS.titleMax),
        criteria: criteriaDraft.slice(0, FIELD_LIMITS.criteriaMax),
        scoringRubric: cleanRubric,
        maxScore: maxVal,
      });
      setRubricDraft(cleanRubric);
      setSaveMessage(isAuthenticated ? 'Tersimpan ke cloud' : 'Tersimpan di sesi ini');
      window.setTimeout(() => setSaveMessage(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan kriteria.';
      setCriteriaError(msg);
    } finally {
      setIsSavingCriteria(false);
    }
  };

  const processSelectedFile = async (file: File) => {
    setFileError(null);
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      setFileError('Format file belum didukung. Unggah file PDF, PNG, JPG, atau WEBP.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setFileError('Ukuran file melebihi batas maksimal 10 MB.');
      return;
    }
    try {
      const dataBase64 = await readFileAsBase64(file);
      setAttachment({
        name: file.name.slice(0, FIELD_LIMITS.attachmentNameMax),
        mimeType: file.type as ReportAttachment['mimeType'],
        sizeBytes: file.size,
        dataBase64,
      });
    } catch {
      setFileError('Gagal membaca file. Silakan coba pilih ulang.');
    }
  };

  const handleFileInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processSelectedFile(file);
    e.target.value = '';
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processSelectedFile(file);
  };

  const handleAnalyze = async () => {
    setAnalysisError(null);
    setCriteriaError(null);

    const maxVal = Number(maxScoreDraft);
    if (!Number.isFinite(maxVal) || maxVal < FIELD_LIMITS.maxScoreMin || maxVal > FIELD_LIMITS.maxScoreMax) {
      setCriteriaError(`Skor maksimal harus antara ${FIELD_LIMITS.maxScoreMin} dan ${FIELD_LIMITS.maxScoreMax}.`);
      return;
    }
    if (criteriaDraft.trim().length < 5) {
      setCriteriaError('Masukkan kriteria penilaian elemen minimal 5 karakter sebelum menganalisis laporan.');
      return;
    }

    if (!attachment) {
      setAnalysisError('Unggah file PDF atau gambar laporan yang akan direview terlebih dahulu.');
      return;
    }

    const cleanRubric = rubricDraft
      .map((r) => ({ weight: r.weight.trim(), description: r.description.trim() }))
      .filter((r) => r.weight.length > 0);

    setIsAnalyzing(true);
    setAnalysisProgress(8);
    setAnalysisStage(getStageLabel(8));
    stopProgressTimer();
    const startTime = Date.now();
    progressTimerRef.current = window.setInterval(() => {
      const elapsedSec = (Date.now() - startTime) / 1000;
      // Smooth asymptotic curve approaching 95% over ~30-45s while awaiting server response
      const next = Math.min(95, Math.round(8 + 87 * (1 - Math.exp(-elapsedSec / 14))));
      setAnalysisProgress(next);
      setAnalysisStage(getStageLabel(next));
    }, 250);

    try {
      const idToken = await getIdToken();
      const response = await fetch('/api/review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          elementCode: selectedElement.code,
          elementTitle: titleDraft.trim() || selectedElement.title,
          groupLabel: groupMeta.label,
          criteria: criteriaDraft.trim(),
          scoringRubric: cleanRubric,
          maxScore: maxVal,
          reportText: '',
          additionalNotes: specialFocus.trim(),
          attachment: {
            name: attachment.name,
            mimeType: attachment.mimeType,
            dataBase64: attachment.dataBase64,
          },
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        if (response.status === 429) {
          onQuotaExceeded?.();
        }
        throw new Error(payload?.error || 'Terjadi kendala saat menganalisis laporan.');
      }

      stopProgressTimer();
      setAnalysisProgress(100);
      setAnalysisStage(getStageLabel(100));

      const result = payload as ReviewAnalysisResult;
      const sourceType: ReportSourceType = 'file';

      const nowLabel = new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());

      setActiveResult(result);
      setResultMeta({
        elementCode: selectedElement.code,
        elementTitle: titleDraft.trim() || selectedElement.title,
        groupLabel: groupMeta.label,
        maxScore: maxVal,
        reviewedAtLabel: nowLabel,
        attachmentName: attachment.name,
      });

      await onReviewCompleted(selectedElement, result, {
        title: titleDraft.trim() || selectedElement.title,
        criteria: criteriaDraft.trim(),
        scoringRubric: cleanRubric,
        maxScore: maxVal,
        reportSourceType: sourceType,
        attachmentName: attachment.name,
        reportExcerpt: '',
      });
    } catch (err: unknown) {
      stopProgressTimer();
      setAnalysisProgress(0);
      setAnalysisStage('');
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi layanan analisis.';
      setAnalysisError(msg);
    } finally {
      stopProgressTimer();
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
      {/* Institutional Header Strip matching reference layout */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <InstitutionalLogoStrip />
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <button
            type="button"
            disabled={!prevElement}
            onClick={() => prevElement && onSelectElement(prevElement.elementId)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="font-mono tabular-nums">{prevElement ? prevElement.code : 'Awal'}</span>
          </button>
          <span className="font-mono tabular-nums text-slate-500 px-1">
            {selectedElement.orderIndex}/97
          </span>
          <button
            type="button"
            disabled={!nextElement}
            onClick={() => nextElement && onSelectElement(nextElement.elementId)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 bg-white rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <span className="font-mono tabular-nums">{nextElement ? nextElement.code : 'Akhir'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Guest sync notice */}
      {!isAuthenticated && (
        <div className="no-print flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-100/80 border border-slate-200 rounded-lg text-xs text-slate-700">
          <span>
            Anda sedang dalam mode lokal. Masuk dengan akun Google agar kriteria 97 elemen, tabel bobot, dan riwayat review tersimpan otomatis ke cloud.
          </span>
          <button
            type="button"
            onClick={onSignInPrompt}
            className="font-semibold text-red-700 hover:text-red-800 whitespace-nowrap cursor-pointer"
          >
            Masuk sekarang
          </button>
        </div>
      )}

      {/* Element Header */}
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold text-red-700">Elemen {selectedElement.code}</span>
            <span aria-hidden="true">·</span>
            <span>{groupMeta.label}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Urutan {selectedElement.orderIndex} dari 97</span>
            {typeof selectedElement.lastScore === 'number' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-emerald-700 font-medium">
                  Nilai terakhir {formatScoreValue(selectedElement.lastScore)}/{formatScoreValue(selectedElement.maxScore)}
                </span>
              </>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {selectedElement.title}
          </h1>
        </div>
      </div>

      {/* Step 1: Element Criteria, Max Score & Bobot/Deskripsi Penilaian */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              1. Kriteria &amp; Skor Maksimal Elemen
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tentukan judul, indikator penilaian, bobot &amp; deskripsi penilaian untuk elemen {selectedElement.code}.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {saveMessage && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <Check className="w-3.5 h-3.5" />
                {saveMessage}
              </span>
            )}
            {isDirty && !saveMessage && (
              <span className="text-xs text-amber-700 font-medium">Perubahan belum disimpan</span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={isSavingCriteria}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {isSavingCriteria ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Simpan Kriteria
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-9">
            <label
              htmlFor="element-title"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Nama / Judul Elemen
            </label>
            <input
              id="element-title"
              type="text"
              maxLength={FIELD_LIMITS.titleMax}
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              placeholder="Contoh: Kebijakan dan Komitmen K2 (Visi/Misi)"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
            />
          </div>
          <div className="sm:col-span-3">
            <label
              htmlFor="element-max-score"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Skor Maksimal Elemen
            </label>
            <input
              id="element-max-score"
              type="number"
              min={FIELD_LIMITS.maxScoreMin}
              max={FIELD_LIMITS.maxScoreMax}
              step="any"
              value={maxScoreDraft}
              onChange={(e) => setMaxScoreDraft(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
            />
            <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
              Skala rubrik: 0–{formatScoreValue(rubricScaleMax)}
            </p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="element-criteria"
              className="block text-xs font-medium text-slate-700"
            >
              Kriteria Penilaian yang Diminta
            </label>
            <span className="text-[11px] font-mono tabular-nums text-slate-400">
              {criteriaDraft.length}/{FIELD_LIMITS.criteriaMax}
            </span>
          </div>
          <textarea
            id="element-criteria"
            rows={5}
            maxLength={FIELD_LIMITS.criteriaMax}
            value={criteriaDraft}
            onChange={(e) => setCriteriaDraft(e.target.value)}
            placeholder={`Kriteria Umum
Kriteria penilaian memuat:
1. Visi/Misi
2. Terkait K2
3. Penetapan oleh PJBU
4. Dokumentasi
5. Publikasi Internal
6. Publikasi Eksternal`}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600 resize-y"
          />
        </div>

        {/* Bobot & Deskripsi Penilaian */}
        <div className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold text-slate-900">
                Bobot &amp; Deskripsi Penilaian
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                Bobot adalah skala penilaian; nilai elemen dihitung otomatis dengan rumus{' '}
                <span className="font-mono text-slate-700">
                  (Bobot ÷ {formatScoreValue(rubricScaleMax)}) × {formatScoreValue(effectiveMaxScore)}
                </span>
                .
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleApplySmk2Template}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ListChecks className="w-3.5 h-3.5 text-slate-500" />
                Template SMK2 (0,1,3,7,9,10)
              </button>
              <button
                type="button"
                onClick={handleAddRubricRow}
                disabled={rubricDraft.length >= FIELD_LIMITS.rubricRowsMax}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Baris
              </button>
            </div>
          </div>

          {rubricDraft.length === 0 ? (
            <div className="px-4 py-4 bg-slate-50 border border-dashed border-slate-300 rounded-lg text-xs text-slate-500 text-center">
              Belum ada tabel bobot penilaian untuk elemen {selectedElement.code}. Klik{' '}
              <button
                type="button"
                onClick={handleApplySmk2Template}
                className="font-semibold text-red-700 hover:underline cursor-pointer"
              >
                Template SMK2 (0,1,3,7,9,10)
              </button>{' '}
              atau tambah baris manual.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2 px-3 w-28">Bobot (Skala)</th>
                    <th className="py-2 px-3 w-28 text-right">Nilai Elemen</th>
                    <th className="py-2 px-3">Deskripsi Penilaian</th>
                    <th className="py-2 px-2 w-10" aria-label="Hapus baris" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {rubricDraft.map((row, idx) => {
                    const numWeight = parseNumericWeight(row.weight);
                    const elementValue =
                      numWeight !== null
                        ? calculateElementScoreFromWeight(
                            numWeight,
                            rubricScaleMax,
                            effectiveMaxScore
                          )
                        : null;
                    return (
                      <tr key={idx}>
                        <td className="py-2 px-3 align-top">
                          <input
                            type="text"
                            value={row.weight}
                            onChange={(e) => handleUpdateRubricRow(idx, 'weight', e.target.value)}
                            placeholder="0"
                            aria-label={`Bobot baris ${idx + 1}`}
                            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
                          />
                        </td>
                        <td className="py-2 px-3 align-middle text-right font-mono tabular-nums text-xs font-semibold text-red-700 whitespace-nowrap">
                          {elementValue !== null ? formatScoreValue(elementValue) : '—'}
                        </td>
                        <td className="py-2 px-3 align-top">
                          <input
                            type="text"
                            value={row.description}
                            onChange={(e) =>
                              handleUpdateRubricRow(idx, 'description', e.target.value)
                            }
                            placeholder="Deskripsi syarat pencapaian bobot ini..."
                            aria-label={`Deskripsi penilaian baris ${idx + 1}`}
                            className="w-full px-2.5 py-1.5 text-xs text-slate-800 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
                          />
                        </td>
                        <td className="py-2 px-2 align-middle text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveRubricRow(idx)}
                            className="p-1.5 text-slate-400 hover:text-rose-700 rounded transition-colors cursor-pointer"
                            aria-label={`Hapus baris bobot ${row.weight || idx + 1}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {criteriaError && (
          <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{criteriaError}</span>
          </div>
        )}
      </section>

      {/* Step 2: Report Upload & Focused Review */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            2. Dokumen Laporan yang Akan Direview
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Unggah file PDF atau gambar halaman laporan untuk diperiksa kesesuaian kriteria, bukti dukung, format, dan kejelasan baca.
          </p>
        </div>

        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,image/png,image/jpeg,image/webp"
            onChange={handleFileInputChange}
            className="hidden"
          />
          {!attachment ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`border border-dashed rounded-lg p-7 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-red-600 bg-red-50/40'
                  : 'border-slate-300 bg-slate-50/60 hover:border-slate-400 hover:bg-slate-50'
              }`}
            >
              <FileUp className="w-6 h-6 text-slate-400 mx-auto mb-2" />
              <div className="text-xs font-semibold text-slate-800">
                Klik untuk unggah atau seret file ke sini
              </div>
              <div className="text-[11px] text-slate-500 mt-1">
                Mendukung PDF, PNG, JPG, atau WEBP (maks. 10 MB) untuk pemeriksaan isi &amp; tata letak visual
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 truncate">
                  {attachment.name}
                </div>
                <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                  {attachment.mimeType === 'application/pdf' ? 'Dokumen PDF' : 'Gambar Laporan'}
                  <span className="mx-1.5">·</span>
                  {formatFileSize(attachment.sizeBytes)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
            </div>
          )}
          {fileError && (
            <div className="text-xs text-rose-700 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {fileError}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="special-focus"
              className="block text-xs font-semibold text-slate-800"
            >
              Pemeriksaan Khusus <span className="text-slate-400 font-normal">(opsional)</span>
            </label>
            <span className="text-[11px] font-mono tabular-nums text-slate-400">
              {specialFocus.length}/2000
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mb-2">
            Jika laporan sebelumnya sudah pernah direview, tuliskan bagian spesifik yang ingin difokuskan kembali (misal revisi temuan, tanda tangan, tabel, atau halaman tertentu).
          </p>
          <textarea
            id="special-focus"
            rows={3}
            maxLength={2000}
            value={specialFocus}
            onChange={(e) => setSpecialFocus(e.target.value)}
            placeholder="Contoh: Sebelumnya dokumen sudah direview. Fokus cek kelengkapan tanda tangan PJBU pada halaman pengesahan, tanggal penetapan, dan bukti publikasi eksternal yang baru diperbaiki."
            className="w-full px-3.5 py-2.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600 resize-y"
          />
        </div>

        {analysisError && (
          <div className="flex items-start gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-3">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{analysisError}</span>
          </div>
        )}

        <div className="space-y-3 pt-2 border-t border-slate-100">
          {isAnalyzing && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 space-y-2">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-slate-700">{analysisStage}</span>
                <span className="font-mono font-bold text-red-700 tabular-nums shrink-0">
                  {analysisProgress}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-700 transition-all duration-300 ease-out"
                  style={{ width: `${analysisProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-500">
              {isAnalyzing
                ? 'Mohon tunggu hingga proses audit selesai 100%.'
                : 'Analisis mencakup estimasi skor sesuai bobot, rincian kriteria, format, kejelasan baca, dan saran perbaikan.'}
            </div>
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-red-700 hover:bg-red-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menganalisis... {analysisProgress}%
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Analisis Laporan
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Step 3: Analysis Result (always positioned below Step 2) */}
      <div ref={resultSectionRef} className="scroll-mt-20 space-y-3">
        <div className="no-print flex items-center justify-between gap-2 px-1">
          <h2 className="text-sm font-semibold text-slate-900">
            3. Hasil Review Laporan
          </h2>
          {activeResult && resultMeta && (
            <span className="text-xs text-slate-500 tabular-nums">
              Elemen {resultMeta.elementCode} · {resultMeta.reviewedAtLabel}
            </span>
          )}
        </div>
        {activeResult && resultMeta ? (
          <ReviewResultView
            elementCode={resultMeta.elementCode}
            elementTitle={resultMeta.elementTitle}
            groupLabel={resultMeta.groupLabel}
            maxScore={resultMeta.maxScore}
            result={activeResult}
            reviewedAtLabel={resultMeta.reviewedAtLabel}
            attachmentName={resultMeta.attachmentName}
          />
        ) : (
          <div className="no-print bg-white border border-dashed border-slate-300 rounded-xl px-6 py-10 text-center space-y-3">
            <div className="text-xs font-semibold text-slate-700 tabular-nums">
              {isAnalyzing
                ? `Sedang memproses audit SMK2 (${analysisProgress}%)`
                : 'Hasil review laporan akan tampil di bagian ini'}
            </div>
            {isAnalyzing && (
              <div className="max-w-sm mx-auto space-y-1.5">
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-red-700 transition-all duration-300 ease-out"
                    style={{ width: `${analysisProgress}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-500">{analysisStage}</div>
              </div>
            )}
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              {isAnalyzing
                ? 'Mencocokkan bukti dokumen terhadap kriteria, bobot skala, MISSING_EVIDENCE, dan temuan kritis.'
                : 'Setelah Anda mengklik Analisis Laporan di atas, estimasi nilai elemen, rincian kriteria, temuan kritis, dan langkah remediasi akan langsung muncul di sini.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
