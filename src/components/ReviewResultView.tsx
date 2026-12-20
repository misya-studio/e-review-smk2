import {
  AlertCircle,
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Download,
  FileQuestion,
  FileText,
  LayoutTemplate,
  Loader2,
  MinusCircle,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatScoreValue } from '../data/elements.ts';
import { exportReviewToPdf } from '../lib/exportReviewPdf.ts';
import { splitAspectPoints } from '../lib/formatAspectPoints.ts';
import type {
  CriterionStatus,
  ImprovementPriority,
  QualityRating,
  ReviewAnalysisResult,
} from '../types/smk2.ts';
import { InstitutionalLogoStrip } from './BrandLogos.tsx';

interface ReviewResultViewProps {
  elementCode: string;
  elementTitle: string;
  groupLabel: string;
  maxScore: number;
  result: ReviewAnalysisResult;
  reviewedAtLabel?: string;
  attachmentName?: string;
}

type SectionKey = 'critical' | 'quality' | 'criteria' | 'strengths' | 'improvements';

const COLLAPSED_SECTIONS: Record<SectionKey, boolean> = {
  critical: false,
  quality: false,
  criteria: false,
  strengths: false,
  improvements: false,
};

const EXPANDED_SECTIONS: Record<SectionKey, boolean> = {
  critical: true,
  quality: true,
  criteria: true,
  strengths: true,
  improvements: true,
};

function getAccentBarColor(pct: number, tierCapped?: boolean): string {
  if (tierCapped) return 'bg-rose-700';
  if (pct >= 75) return 'bg-emerald-600';
  if (pct >= 60) return 'bg-amber-500';
  return 'bg-rose-600';
}

function getScoreTextColor(pct: number, tierCapped?: boolean): string {
  if (tierCapped) return 'text-rose-700';
  if (pct >= 75) return 'text-emerald-700';
  if (pct >= 60) return 'text-amber-700';
  return 'text-rose-700';
}

function getRowAccentBorder(status: CriterionStatus): string {
  if (status === 'terpenuhi') return 'border-l-2 border-l-emerald-500';
  if (status === 'sebagian') return 'border-l-2 border-l-amber-400';
  return 'border-l-2 border-l-rose-500';
}

function getAspectTopBar(rating: QualityRating): string {
  if (rating === 'Baik') return 'bg-emerald-500';
  if (rating === 'Cukup') return 'bg-amber-400';
  return 'bg-rose-500';
}

function getAspectDotColor(rating: QualityRating): string {
  if (rating === 'Baik') return 'bg-emerald-500';
  if (rating === 'Cukup') return 'bg-amber-400';
  return 'bg-rose-500';
}

function getAspectTextColor(rating: QualityRating): string {
  if (rating === 'Baik') return 'text-emerald-700';
  if (rating === 'Cukup') return 'text-amber-700';
  return 'text-rose-700';
}

function getPriorityAccent(priority: ImprovementPriority): {
  border: string;
  text: string;
  label: string;
} {
  if (priority === 'Tinggi') {
    return { border: 'border-l-rose-600', text: 'text-rose-700', label: 'PRIORITAS TINGGI' };
  }
  if (priority === 'Sedang') {
    return { border: 'border-l-amber-500', text: 'text-amber-700', label: 'PRIORITAS SEDANG' };
  }
  return { border: 'border-l-slate-400', text: 'text-slate-600', label: 'PRIORITAS RENDAH' };
}

function renderCriterionStatus(status: CriterionStatus) {
  if (status === 'terpenuhi') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        Terpenuhi
      </span>
    );
  }
  if (status === 'sebagian') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <MinusCircle className="w-4 h-4 shrink-0" />
        Sebagian
      </span>
    );
  }
  if (status === 'missing_evidence') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-rose-700 whitespace-nowrap">
        <FileQuestion className="w-4 h-4 shrink-0" />
        MISSING_EVIDENCE
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 whitespace-nowrap">
      <XCircle className="w-4 h-4 shrink-0" />
      Belum
    </span>
  );
}

function renderAspectRating(rating: QualityRating) {
  if (rating === 'Baik') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Baik
      </span>
    );
  }
  if (rating === 'Cukup') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
        <AlertCircle className="w-3.5 h-3.5" />
        Cukup
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
      <AlertTriangle className="w-3.5 h-3.5" />
      Perlu Ditingkatkan
    </span>
  );
}

export function ReviewResultView({
  elementCode,
  elementTitle,
  groupLabel,
  maxScore,
  result,
  reviewedAtLabel,
  attachmentName,
}: ReviewResultViewProps) {
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>(COLLAPSED_SECTIONS);

  useEffect(() => {
    setOpenSections(COLLAPSED_SECTIONS);
  }, [elementCode, result, reviewedAtLabel]);

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const criticalList = result.criticalDeficiencies ?? [];
  const hasCritical = criticalList.length > 0;
  const hasCriteria = result.criteriaBreakdown.length > 0;
  const hasStrengths = result.strengths.length > 0;

  const visibleKeys: SectionKey[] = [
    ...(hasCriteria ? (['criteria'] as SectionKey[]) : []),
    'critical',
    ...(hasStrengths ? (['strengths'] as SectionKey[]) : []),
    'quality',
    'improvements',
  ];

  const allExpanded = visibleKeys.every((k) => openSections[k]);

  const handleToggleAll = () => {
    setOpenSections(allExpanded ? COLLAPSED_SECTIONS : EXPANDED_SECTIONS);
  };

  const pct = Math.max(0, Math.min(100, result.percentage));

  const criteriaCounts = result.criteriaBreakdown.reduce(
    (acc, item) => {
      acc[item.status] += 1;
      return acc;
    },
    { terpenuhi: 0, sebagian: 0, belum: 0, missing_evidence: 0 }
  );

  const priorityCounts = result.improvements.reduce(
    (acc, item) => {
      acc[item.priority] += 1;
      return acc;
    },
    { Tinggi: 0, Sedang: 0, Rendah: 0 }
  );

  const qualityItems = [
    {
      key: 'formatting',
      shortTitle: 'Format',
      title: 'Kerapian Format',
      icon: LayoutTemplate,
      data: result.qualityAspects.formatting,
    },
    {
      key: 'readability',
      shortTitle: 'Baca',
      title: 'Kejelasan Baca',
      icon: BookOpenCheck,
      data: result.qualityAspects.readability,
    },
    {
      key: 'completeness',
      shortTitle: 'Isi',
      title: 'Kelengkapan Isi',
      icon: ClipboardCheck,
      data: result.qualityAspects.completeness,
    },
    {
      key: 'evidenceStrength',
      shortTitle: 'Bukti',
      title: 'Kekuatan Bukti',
      icon: ShieldCheck,
      data: result.qualityAspects.evidenceStrength,
    },
  ];

  const handleDownloadPdf = async () => {
    setExportMessage(null);
    setIsExportingPdf(true);
    try {
      await exportReviewToPdf({
        elementCode,
        elementTitle,
        groupLabel,
        maxScore,
        result,
        reviewedAtLabel,
        attachmentName,
      });
      setExportMessage('File PDF berhasil diunduh.');
      window.setTimeout(() => setExportMessage(null), 3500);
    } catch {
      setExportMessage('Gagal membuat file PDF. Silakan coba ulang.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrint = () => {
    setExportMessage(null);
    try {
      window.print();
    } catch {
      setExportMessage('Pratinjau cetak diblokir browser. Gunakan tombol Simpan PDF.');
    }
  };

  return (
    <section
      className="print-full bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
      aria-label="Hasil analisis laporan"
    >
      {/* Colored Status Accent Strip */}
      <div className={`h-1.5 w-full ${getAccentBarColor(pct, result.tierCapped)}`} />

      {/* Print-only institutional header */}
      <div className="hidden print-only p-6 border-b border-slate-200">
        <div className="flex items-center justify-between gap-4">
          <InstitutionalLogoStrip />
          <div className="text-right text-xs text-slate-500">
            <div className="font-semibold text-slate-900">E-Review SMK2 IPP Kalteng-1</div>
            <div>Lembar Hasil Evaluasi Elemen {elementCode}</div>
          </div>
        </div>
      </div>

      {/* Executive Header & Score Summary */}
      <div className="p-5 sm:p-7 border-b border-slate-200 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2.5 flex-1 min-w-0">
            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono font-bold text-red-700 tracking-wide">
                ELEMEN {elementCode}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700">{groupLabel}</span>
              {reviewedAtLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{reviewedAtLabel}</span>
                </>
              )}
              {attachmentName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[260px]" title={attachmentName}>
                    {attachmentName}
                  </span>
                </>
              )}
            </div>

            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
              {elementTitle}
            </h3>

            {/* Highlighted Executive Summary Box */}
            <div className="bg-slate-50 border-l-4 border-l-slate-400 rounded-r-lg px-4 py-3 space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Ringkasan Eksekutif
              </div>
              <p className="text-[13px] text-slate-700 leading-relaxed">
                {result.executiveSummary}
              </p>
            </div>
          </div>

          {/* Dominant Score Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col justify-between shrink-0 lg:w-[220px]">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Nilai Elemen {elementCode}
            </div>
            <div className="flex items-baseline gap-1.5 mt-1 font-mono tabular-nums">
              <span
                className={`text-4xl sm:text-5xl font-bold tracking-tight ${getScoreTextColor(
                  pct,
                  result.tierCapped
                )}`}
              >
                {formatScoreValue(result.estimatedScore)}
              </span>
              <span className="text-lg font-medium text-slate-400">
                / {formatScoreValue(maxScore)}
              </span>
            </div>
            {typeof result.scaleWeight === 'number' && typeof result.scaleMax === 'number' && (
              <div className="text-xs font-mono tabular-nums text-slate-600 mt-1">
                Bobot skala {formatScoreValue(result.scaleWeight)} /{' '}
                {formatScoreValue(result.scaleMax)}
              </div>
            )}
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mt-3">
              <div
                className={`h-full transition-all duration-300 ${getAccentBarColor(
                  pct,
                  result.tierCapped
                )}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 mt-2 text-xs tabular-nums">
              <span className="font-mono font-semibold text-slate-700">{pct}%</span>
              <span className={`font-semibold ${getScoreTextColor(pct, result.tierCapped)}`}>
                {result.complianceLabel}
              </span>
            </div>
            {result.tierCapped && (
              <div className="text-[11px] font-medium text-rose-700 mt-1.5 pt-1.5 border-t border-slate-200">
                Predikat dibatasi temuan kritis
              </div>
            )}
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="no-print pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500 min-h-[1rem]">
            {exportMessage ? (
              <span
                className={
                  exportMessage.includes('berhasil')
                    ? 'text-emerald-700 font-medium'
                    : 'text-rose-700 font-medium'
                }
              >
                {exportMessage}
              </span>
            ) : (
              'Tampilan awal diringkas agar menyeluruh — klik tiap bagian di bawah untuk melihat detail.'
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  allExpanded ? 'rotate-180' : ''
                }`}
              />
              {allExpanded ? 'Ringkas Semua' : 'Perluas Semua'}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              Cetak
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Menyiapkan PDF...
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  Simpan PDF
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Detail Sections */}
      <div className="divide-y divide-slate-200">
        {/* 1. Criteria Breakdown Table */}
        {hasCriteria && (
          <div>
            <button
              type="button"
              onClick={() => toggleSection('criteria')}
              aria-expanded={openSections.criteria}
              className="w-full px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
            >
              <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                1. Kesesuaian Terhadap Kriteria ({result.criteriaBreakdown.length})
              </h4>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums">
                <span className="text-emerald-700 font-semibold">
                  {criteriaCounts.terpenuhi} Terpenuhi
                </span>
                <span className="text-amber-700 font-semibold">
                  {criteriaCounts.sebagian} Sebagian
                </span>
                {criteriaCounts.belum > 0 && (
                  <span className="text-rose-700 font-semibold">
                    {criteriaCounts.belum} Belum
                  </span>
                )}
                {criteriaCounts.missing_evidence > 0 && (
                  <span className="font-mono text-rose-700 font-bold">
                    {criteriaCounts.missing_evidence} MISSING_EVIDENCE
                  </span>
                )}
                <ChevronDown
                  className={`no-print w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    openSections.criteria ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            <div className={openSections.criteria ? 'px-5 sm:px-7 pb-6 pt-1' : 'hidden print:block px-5 sm:px-7 pb-6 pt-1'}>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900 text-white text-xs font-semibold">
                      <th className="py-3 px-3 w-11 text-center">No</th>
                      <th className="py-3 px-4 w-[24%]">Butir Kriteria</th>
                      <th className="py-3 px-4 w-[17%]">Status</th>
                      <th className="py-3 px-4 w-[28%]">Bukti di Laporan</th>
                      <th className="py-3 px-4 w-[26%]">Catatan Auditor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-[13px] text-slate-700 align-top">
                    {result.criteriaBreakdown.map((row, idx) => (
                      <tr
                        key={`${row.criterion}-${idx}`}
                        className={`even:bg-slate-50/50 ${getRowAccentBorder(row.status)}`}
                      >
                        <td className="py-3.5 px-3 text-center font-mono text-xs text-slate-400 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-900 leading-relaxed">
                          {row.criterion}
                        </td>
                        <td className="py-3.5 px-4">{renderCriterionStatus(row.status)}</td>
                        <td className="py-3.5 px-4 text-slate-600 leading-relaxed">
                          {row.evidence ? (
                            row.evidence
                          ) : (
                            <span className="italic text-slate-400">
                              Tidak ditemukan bukti terverifikasi.
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 leading-relaxed">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 2. Critical Deficiencies / Statutory Red Flags */}
        <div
          className={
            hasCritical ? 'bg-rose-50/60 border-l-4 border-l-rose-700' : 'bg-white'
          }
        >
          <button
            type="button"
            onClick={() => toggleSection('critical')}
            aria-expanded={openSections.critical}
            className={`w-full px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
              hasCritical ? 'hover:bg-rose-50' : 'hover:bg-slate-50/80'
            }`}
          >
            <div
              className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${
                hasCritical ? 'text-rose-800' : 'text-slate-900 normal-case text-sm tracking-tight'
              }`}
            >
              {hasCritical ? (
                <ShieldAlert className="w-4 h-4 shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
              )}
              <span>2. Temuan Kritis &amp; Pembatas Predikat ({criticalList.length})</span>
            </div>
            <div
              className={`flex items-center gap-3 text-xs ${
                hasCritical ? 'text-rose-800' : 'text-emerald-700'
              }`}
            >
              <span className="font-medium truncate max-w-[300px]">
                {hasCritical
                  ? `${criticalList[0]?.title}${
                      criticalList.length > 1 ? ` +${criticalList.length - 1} lainnya` : ''
                    }`
                  : 'Tidak ada temuan kritis'}
              </span>
              <ChevronDown
                className={`no-print w-4 h-4 shrink-0 transition-transform duration-200 ${
                  hasCritical ? '' : 'text-slate-400'
                } ${openSections.critical ? 'rotate-180' : ''}`}
              />
            </div>
          </button>

          <div
            className={
              openSections.critical
                ? 'px-5 sm:px-7 pb-5 pt-1'
                : 'hidden print:block px-5 sm:px-7 pb-5 pt-1'
            }
          >
            {hasCritical ? (
              <ul className="space-y-3 border-t border-rose-200/70 pt-3">
                {criticalList.map((def, idx) => (
                  <li
                    key={idx}
                    className="pb-3 border-b border-rose-200/70 last:border-b-0 last:pb-0 space-y-1"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-rose-800">
                        {def.severity}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{def.title}</span>
                    </div>
                    <p className="text-[13px] text-slate-700 leading-relaxed">{def.detail}</p>
                    {def.tierImpact && (
                      <p className="text-xs text-rose-800 font-semibold">
                        Dampak predikat: {def.tierImpact}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="border-t border-slate-100 pt-3 text-[13px] text-slate-500 leading-relaxed">
                Tidak ada temuan kritis atau pembatas predikat yang teridentifikasi pada laporan
                ini.
              </p>
            )}
          </div>
        </div>

        {/* 3. Strengths */}
        {hasStrengths && (
          <div className="bg-emerald-50/20">
            <button
              type="button"
              onClick={() => toggleSection('strengths')}
              aria-expanded={openSections.strengths}
              className="w-full px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-emerald-50/50 transition-colors cursor-pointer"
            >
              <h4 className="text-sm font-bold text-slate-900 tracking-tight">
                3. Kekuatan Laporan ({result.strengths.length})
              </h4>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-emerald-700 font-medium truncate max-w-[320px]">
                  {result.strengths[0]}
                  {result.strengths.length > 1 ? ` +${result.strengths.length - 1} lainnya` : ''}
                </span>
                <ChevronDown
                  className={`no-print w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    openSections.strengths ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            <div className={openSections.strengths ? 'px-5 sm:px-7 pb-6 pt-1' : 'hidden print:block px-5 sm:px-7 pb-6 pt-1'}>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.strengths.map((item, idx) => {
                  const match = item.match(/^\[Inovasi\s*[–-]\s*([^\]]+)\]\s*(.*)$/i);
                  if (match) {
                    const pillar = match[1].trim();
                    const detail = match[2].trim();
                    return (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 bg-white border border-emerald-200 border-l-4 border-l-emerald-600 rounded-lg px-4 py-3 text-[13px] text-slate-700 leading-relaxed"
                      >
                        <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                            Inovasi · {pillar}
                          </div>
                          <div>{detail}</div>
                        </div>
                      </li>
                    );
                  }
                  return (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 bg-white border border-slate-200 rounded-lg px-4 py-3 text-[13px] text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}

        {/* 4. Quality Aspects */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('quality')}
            aria-expanded={openSections.quality}
            className="w-full px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
          >
            <h4 className="text-sm font-bold text-slate-900 tracking-tight">
              4. Aspek Kualitas Dokumen
            </h4>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs">
                {qualityItems.map((item) => (
                  <span key={item.key} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <span className={`w-2 h-2 rounded-full ${getAspectDotColor(item.data.rating)}`} />
                    <span className="text-slate-500">{item.shortTitle}:</span>
                    <span className={`font-semibold ${getAspectTextColor(item.data.rating)}`}>
                      {item.data.rating === 'Perlu Ditingkatkan' ? 'Kurang' : item.data.rating}
                    </span>
                  </span>
                ))}
              </div>
              <ChevronDown
                className={`no-print w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                  openSections.quality ? 'rotate-180' : ''
                }`}
              />
            </div>
          </button>

          <div className={openSections.quality ? 'px-5 sm:px-7 pb-6 pt-1' : 'hidden print:block px-5 sm:px-7 pb-6 pt-1'}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {qualityItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.key}
                    className="bg-slate-50/70 border border-slate-200 rounded-xl overflow-hidden flex flex-col"
                  >
                    <div className={`h-1 w-full ${getAspectTopBar(item.data.rating)}`} />
                    <div className="p-4 space-y-2 flex-1">
                      <div className="flex items-center gap-2 text-slate-800">
                        <Icon className="w-4 h-4 text-slate-500 shrink-0" />
                        <span className="text-xs font-bold">{item.title}</span>
                      </div>
                      <div>{renderAspectRating(item.data.rating)}</div>
                      {(() => {
                        const points = splitAspectPoints(item.data.note);
                        if (points.length <= 1) {
                          return (
                            <p className="text-[12.5px] text-slate-600 leading-relaxed pt-0.5">
                              {points[0] ?? '—'}
                            </p>
                          );
                        }
                        return (
                          <ul className="space-y-1.5 text-[12.5px] text-slate-600 leading-relaxed pt-0.5">
                            {points.map((point, pIdx) => (
                              <li key={pIdx} className="flex items-start gap-2">
                                <span
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 mt-[7px] ${getAspectDotColor(item.data.rating)}`}
                                  aria-hidden="true"
                                />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        );
                      })()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 5. Engineering-Grade Remediation Steps */}
        <div>
          <button
            type="button"
            onClick={() => toggleSection('improvements')}
            aria-expanded={openSections.improvements}
            className="w-full px-5 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
          >
            <h4 className="text-sm font-bold text-slate-900 tracking-tight">
              5. Langkah Remediasi &amp; Tindak Lanjut ({result.improvements.length})
            </h4>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs tabular-nums">
              {result.improvements.length === 0 ? (
                <span className="text-emerald-700 font-medium">Tidak ada perbaikan mendesak</span>
              ) : (
                <>
                  {priorityCounts.Tinggi > 0 && (
                    <span className="text-rose-700 font-semibold">
                      {priorityCounts.Tinggi} Tinggi
                    </span>
                  )}
                  {priorityCounts.Sedang > 0 && (
                    <span className="text-amber-700 font-semibold">
                      {priorityCounts.Sedang} Sedang
                    </span>
                  )}
                  {priorityCounts.Rendah > 0 && (
                    <span className="text-slate-600 font-semibold">
                      {priorityCounts.Rendah} Rendah
                    </span>
                  )}
                </>
              )}
              <ChevronDown
                className={`no-print w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                  openSections.improvements ? 'rotate-180' : ''
                }`}
              />
            </div>
          </button>

          <div className={openSections.improvements ? 'px-5 sm:px-7 pb-6 pt-1' : 'hidden print:block px-5 sm:px-7 pb-6 pt-1'}>
            {result.improvements.length === 0 ? (
              <p className="text-[13px] text-slate-500">
                Tidak ada catatan perbaikan mendesak yang perlu ditindaklanjuti.
              </p>
            ) : (
              <ol className="space-y-4">
                {result.improvements.map((imp, idx) => {
                  const prio = getPriorityAccent(imp.priority);
                  return (
                    <li
                      key={idx}
                      className={`border border-slate-200 border-l-4 ${prio.border} rounded-xl p-5 bg-white space-y-3`}
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-slate-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className={`text-[11px] font-bold tracking-wider ${prio.text}`}>
                          {prio.label}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="text-sm font-bold text-slate-900 leading-snug">
                          {imp.issue}
                        </div>
                        <p className="text-[13px] text-slate-700 leading-relaxed">
                          {imp.suggestion}
                        </p>
                      </div>

                      {(imp.artifactNeeded || imp.ownerRole || imp.acceptanceCriteria) && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-slate-100 bg-slate-50/70 -mx-5 -mb-5 px-5 py-3.5 rounded-b-xl text-xs">
                          {imp.artifactNeeded && (
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                                <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Artefak Wajib</span>
                              </div>
                              <p className="text-slate-600 leading-relaxed">{imp.artifactNeeded}</p>
                            </div>
                          )}
                          {imp.ownerRole && (
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                                <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Penanggung Jawab</span>
                              </div>
                              <p className="text-slate-600 leading-relaxed">{imp.ownerRole}</p>
                            </div>
                          )}
                          {imp.acceptanceCriteria && (
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                                <Target className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>Kriteria Keberterimaan</span>
                              </div>
                              <p className="text-slate-600 leading-relaxed">
                                {imp.acceptanceCriteria}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
