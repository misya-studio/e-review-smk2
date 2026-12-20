import type { SavedReviewRecord } from '../types/smk2.ts';

export const DEFAULT_DAILY_LIMIT = 20;
const LIMIT_STORAGE_KEY = 'smk2_daily_quota_limit';
const EXHAUSTED_STORAGE_KEY = 'smk2_quota_429_at';
const PACIFIC_TZ = 'America/Los_Angeles';

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function getZonedParts(date: Date, timeZone: string): ZonedParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(date);
  const pick = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return {
    year: pick('year'),
    month: pick('month'),
    day: pick('day'),
    hour: pick('hour'),
    minute: pick('minute'),
    second: pick('second'),
  };
}

/**
 * Convert a wall-clock date/time in America/Los_Angeles to its exact UTC Date.
 * Runs a second pass to remain accurate across DST transitions.
 */
function pacificMidnightToUtc(year: number, month: number, day: number): Date {
  const approxUtc = new Date(Date.UTC(year, month - 1, day, 8, 0, 0));
  const check1 = getZonedParts(approxUtc, PACIFIC_TZ);
  const offset1Ms =
    Date.UTC(check1.year, check1.month - 1, check1.day, check1.hour, check1.minute, check1.second) -
    approxUtc.getTime();
  const candidate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - offset1Ms);

  const check2 = getZonedParts(candidate, PACIFIC_TZ);
  const offset2Ms =
    Date.UTC(check2.year, check2.month - 1, check2.day, check2.hour, check2.minute, check2.second) -
    candidate.getTime();
  return new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - offset2Ms);
}

export function getPacificResetWindow(now: Date = new Date()): {
  cycleStart: Date;
  nextReset: Date;
} {
  const p = getZonedParts(now, PACIFIC_TZ);
  const cycleStart = pacificMidnightToUtc(p.year, p.month, p.day);
  const nextDayUtc = new Date(Date.UTC(p.year, p.month - 1, p.day + 1));
  const nextReset = pacificMidnightToUtc(
    nextDayUtc.getUTCFullYear(),
    nextDayUtc.getUTCMonth() + 1,
    nextDayUtc.getUTCDate()
  );
  return { cycleStart, nextReset };
}

export function loadDailyLimit(): number {
  try {
    const raw = window.localStorage.getItem(LIMIT_STORAGE_KEY);
    if (!raw) return DEFAULT_DAILY_LIMIT;
    const parsed = Math.floor(Number(raw));
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 1000) return parsed;
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_DAILY_LIMIT;
}

export function saveDailyLimit(limit: number): number {
  const safe = Math.max(1, Math.min(1000, Math.floor(Number(limit) || DEFAULT_DAILY_LIMIT)));
  try {
    window.localStorage.setItem(LIMIT_STORAGE_KEY, String(safe));
  } catch {
    // Ignore storage errors
  }
  return safe;
}

export function loadQuotaExhaustedAt(): number | null {
  try {
    const raw = window.localStorage.getItem(EXHAUSTED_STORAGE_KEY);
    if (!raw) return null;
    const ts = Number(raw);
    if (!Number.isFinite(ts) || ts <= 0) return null;
    const { cycleStart } = getPacificResetWindow(new Date());
    if (ts < cycleStart.getTime()) {
      window.localStorage.removeItem(EXHAUSTED_STORAGE_KEY);
      return null;
    }
    return ts;
  } catch {
    return null;
  }
}

export function saveQuotaExhaustedAt(ts: number | null): void {
  try {
    if (ts === null) {
      window.localStorage.removeItem(EXHAUSTED_STORAGE_KEY);
    } else {
      window.localStorage.setItem(EXHAUSTED_STORAGE_KEY, String(ts));
    }
  } catch {
    // Ignore storage errors
  }
}

export function countReviewsInCurrentCycle(
  reviews: SavedReviewRecord[],
  now: Date = new Date()
): number {
  const { cycleStart } = getPacificResetWindow(now);
  const startMs = cycleStart.getTime();
  return reviews.reduce((count, review) => {
    const createdMs = review.createdAt instanceof Date ? review.createdAt.getTime() : 0;
    return createdMs >= startMs ? count + 1 : count;
  }, 0);
}

export function formatCountdown(ms: number): string {
  if (ms <= 60_000) return '< 1 menit lagi';
  const totalMinutes = Math.floor(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours <= 0) return `${minutes} menit lagi`;
  if (minutes === 0) return `${hours} jam lagi`;
  return `${hours} jam ${minutes} menit lagi`;
}

export function formatResetLocalLabel(nextReset: Date, now: Date = new Date()): string {
  const timeStr = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(nextReset);
  const sameDay =
    now.getFullYear() === nextReset.getFullYear() &&
    now.getMonth() === nextReset.getMonth() &&
    now.getDate() === nextReset.getDate();
  if (sameDay) return `Hari ini, ${timeStr}`;
  const dayLabel = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
  }).format(nextReset);
  return `${dayLabel}, ${timeStr}`;
}
