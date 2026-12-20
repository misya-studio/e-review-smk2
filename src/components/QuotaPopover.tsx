import { AlertTriangle, CheckCircle2, Clock, ExternalLink, Gauge, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  countReviewsInCurrentCycle,
  formatCountdown,
  formatResetLocalLabel,
  getPacificResetWindow,
  saveDailyLimit,
} from '../lib/quotaTracker.ts';
import type { SavedReviewRecord } from '../types/smk2.ts';

interface QuotaPopoverProps {
  reviews: SavedReviewRecord[];
  dailyLimit: number;
  quotaExhaustedAt: number | null;
  onChangeDailyLimit: (nextLimit: number) => void;
  onClearExhaustedFlag: () => void;
}

export function QuotaPopover({
  reviews,
  dailyLimit,
  quotaExhaustedAt,
  onChangeDailyLimit,
  onClearExhaustedFlag,
}: QuotaPopoverProps) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [limitDraft, setLimitDraft] = useState(String(dailyLimit));
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLimitDraft(String(dailyLimit));
  }, [dailyLimit]);

  useEffect(() => {
    if (!open) return;
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 30_000);

    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const { cycleStart, nextReset } = getPacificResetWindow(now);
  const usedToday = countReviewsInCurrentCycle(reviews, now);
  const serverExhaustedActive =
    quotaExhaustedAt !== null && quotaExhaustedAt >= cycleStart.getTime();
  const remaining = serverExhaustedActive ? 0 : Math.max(0, dailyLimit - usedToday);
  const ratio = Math.min(100, Math.round((usedToday / Math.max(1, dailyLimit)) * 100));

  const status: 'ok' | 'low' | 'exhausted' =
    serverExhaustedActive || remaining === 0
      ? 'exhausted'
      : remaining <= Math.max(2, Math.ceil(dailyLimit * 0.2))
        ? 'low'
        : 'ok';

  const buttonStyles =
    status === 'exhausted'
      ? 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
      : status === 'low'
        ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';

  const barColor =
    status === 'exhausted'
      ? 'bg-rose-600'
      : status === 'low'
        ? 'bg-amber-500'
        : 'bg-emerald-600';

  const handleSaveLimit = () => {
    const parsed = Number(limitDraft);
    if (!Number.isFinite(parsed) || parsed < 1) {
      setLimitDraft(String(dailyLimit));
      return;
    }
    const saved = saveDailyLimit(parsed);
    onChangeDailyLimit(saved);
    setLimitDraft(String(saved));
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap cursor-pointer ${buttonStyles}`}
      >
        <Gauge className="w-3.5 h-3.5 shrink-0" />
        <span className="tabular-nums">
          {status === 'exhausted' ? 'Kuota Habis' : `Sisa ${remaining}/${dailyLimit}`}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Informasi Kuota Pengecekan"
          className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg p-4 z-50 space-y-3.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Kuota Pengecekan Harian</h3>
              <p className="text-[11px] text-slate-500">
                 Dihitung dari riwayat review sejak reset harian terakhir
              </p>
            </div>
            {status === 'exhausted' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 shrink-0">
                <AlertTriangle className="w-3.5 h-3.5" />
                Habis
              </span>
            ) : status === 'low' ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 shrink-0">
                <AlertTriangle className="w-3.5 h-3.5" />
                Menipis
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Tersedia
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between text-xs">
              <span className="text-slate-600">
                Terpakai hari ini:{' '}
                <strong className="font-semibold text-slate-900 tabular-nums">
                  {usedToday}
                </strong>{' '}
                dokumen
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                Sisa {remaining}/{dailyLimit}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${barColor}`}
                style={{ width: `${serverExhaustedActive ? 100 : ratio}%` }}
              />
            </div>
          </div>

          {serverExhaustedActive && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-800 space-y-1.5">
              <p className="leading-relaxed">
                Layanan analisis melaporkan batas kuota tercapai pada siklus ini. Tunggu jadwal isi
                ulang atau periksa batas di Google AI Studio.
              </p>
              <button
                type="button"
                onClick={onClearExhaustedFlag}
                className="inline-flex items-center gap-1 font-semibold text-rose-700 hover:text-rose-900 underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset penanda batas (coba lagi)
              </button>
            </div>
          )}

          <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2.5 flex items-start gap-2 text-xs text-slate-700">
            <Clock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-medium text-slate-900">
                Terisi ulang: {formatResetLocalLabel(nextReset, now)}
              </p>
              <p className="text-[11px] text-slate-500 tabular-nums">
                {formatCountdown(nextReset.getTime() - now.getTime())} (jadwal reset 00:00 PT)
              </p>
            </div>
          </div>

          <div className="pt-1 border-t border-slate-100 flex items-center justify-between gap-2">
            <label htmlFor="daily-quota-input" className="text-xs text-slate-600 shrink-0">
              Batas harian:
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id="daily-quota-input"
                type="number"
                min={1}
                max={1000}
                value={limitDraft}
                onChange={(e) => setLimitDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveLimit();
                }}
                className="w-16 px-2 py-1 text-xs border border-slate-300 rounded-md text-right tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900/20 focus:border-slate-500"
              />
              <button
                type="button"
                onClick={handleSaveLimit}
                className="px-2.5 py-1 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Simpan
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>Cek kuota &amp; tagihan resmi:</span>
            <a
              href="https://aistudio.google.com/rate-limit"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-900 underline shrink-0"
            >
              Google AI Studio
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
