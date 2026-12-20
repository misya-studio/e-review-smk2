import { ArrowLeft, Eye, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatScoreValue, GROUP_ORDER } from '../data/elements.ts';
import type { ElementGroup, SavedReviewRecord, Smk2GroupMeta } from '../types/smk2.ts';
import { ReviewResultView } from './ReviewResultView.tsx';

interface HistoryViewProps {
  reviews: SavedReviewRecord[];
  groups: Smk2GroupMeta[];
  isLoading: boolean;
  isAuthenticated: boolean;
  onDeleteReview: (reviewId: string) => Promise<void>;
  onSignInPrompt: () => void;
}

function formatDateId(date: Date | string): string {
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

export function HistoryView({
  reviews,
  groups,
  isLoading,
  isAuthenticated,
  onDeleteReview,
  onSignInPrompt,
}: HistoryViewProps) {
  const [groupFilter, setGroupFilter] = useState<'ALL' | ElementGroup>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const groupLabelMap = useMemo(() => {
    const map = new Map<ElementGroup, string>();
    groups.forEach((g) => map.set(g.groupId, g.label));
    return map;
  }, [groups]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      if (groupFilter !== 'ALL' && r.elementGroup !== groupFilter) return false;
      if (q) {
        return (
          r.elementCode.toLowerCase().includes(q) ||
          r.elementTitle.toLowerCase().includes(q) ||
          r.executiveSummary.toLowerCase().includes(q) ||
          r.attachmentName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [reviews, groupFilter, searchQuery]);

  const selectedReview = reviews.find((r) => r.id === selectedReviewId) ?? null;

  if (selectedReview) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-5">
        <button
          type="button"
          onClick={() => setSelectedReviewId(null)}
          className="no-print inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke daftar riwayat
        </button>

        <ReviewResultView
          elementCode={selectedReview.elementCode}
          elementTitle={selectedReview.elementTitle}
          groupLabel={groupLabelMap.get(selectedReview.elementGroup) ?? `Kelompok ${selectedReview.elementGroup}`}
          maxScore={selectedReview.maxScore}
          result={selectedReview}
          reviewedAtLabel={formatDateId(selectedReview.createdAt)}
          attachmentName={selectedReview.attachmentName}
        />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
      <div className="pb-5 border-b border-slate-200 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Riwayat Hasil Review
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Arsip evaluasi laporan SMK2 yang telah dianalisis beserta estimasi skor dan saran perbaikannya.
          </p>
        </div>
        {!isAuthenticated && (
          <button
            type="button"
            onClick={onSignInPrompt}
            className="text-xs font-semibold text-red-700 hover:text-red-800 cursor-pointer"
          >
            Masuk Google untuk sinkronisasi riwayat
          </button>
        )}
      </div>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['ALL', ...GROUP_ORDER] as Array<'ALL' | ElementGroup>).map((tab) => {
              const label =
                tab === 'ALL'
                  ? 'Semua komponen (A–E)'
                  : `${tab}. ${groupLabelMap.get(tab) ?? ''}`;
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

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode, judul, atau file..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-xs text-slate-500">Memuat riwayat review...</div>
        ) : filteredReviews.length === 0 ? (
          <div className="p-10 text-center space-y-1">
            <div className="text-sm font-semibold text-slate-800">
              Belum ada riwayat review
            </div>
            <p className="text-xs text-slate-500">
              Jalankan analisis pada salah satu dari 97 elemen di Ruang Review untuk menyimpan hasilnya di sini.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60 text-xs font-semibold text-slate-500">
                  <th className="py-2.5 px-6 w-40">Waktu</th>
                  <th className="py-2.5 px-4 w-20">Elemen</th>
                  <th className="py-2.5 px-4">Judul &amp; Sumber</th>
                  <th className="py-2.5 px-4 w-28 text-right">Estimasi</th>
                  <th className="py-2.5 px-4 w-36">Kesesuaian</th>
                  <th className="py-2.5 px-6 w-36 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredReviews.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-6 text-slate-500 tabular-nums whitespace-nowrap">
                      {formatDateId(item.createdAt)}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900 tabular-nums">
                      {item.elementCode}
                    </td>
                    <td className="py-3 px-4 max-w-sm">
                      <div className="font-medium text-slate-900 truncate">
                        {item.elementTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.attachmentName
                          ? item.attachmentName
                          : item.reportSourceType === 'text'
                          ? 'Input teks laporan'
                          : 'Dokumen terlampir'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        {formatScoreValue(item.estimatedScore)}/{formatScoreValue(item.maxScore)}
                      </div>
                      {typeof item.scaleWeight === 'number' && typeof item.scaleMax === 'number' && (
                        <div className="text-[11px] text-slate-500">
                          Bobot {formatScoreValue(item.scaleWeight)}/{formatScoreValue(item.scaleMax)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                      {item.complianceLabel}
                      <span className="text-slate-400 ml-1.5 font-mono tabular-nums">
                        ({item.percentage}%)
                      </span>
                    </td>
                    <td className="py-3 px-6 text-right whitespace-nowrap">
                      {confirmDeleteId === item.id ? (
                        <span className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteReview(item.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-xs font-semibold text-rose-700 hover:underline cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                          >
                            Batal
                          </button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedReviewId(item.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 hover:text-red-700 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Lihat
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="text-slate-400 hover:text-rose-700 cursor-pointer"
                            aria-label={`Hapus riwayat ${item.elementCode}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
