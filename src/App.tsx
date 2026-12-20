/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AlertCircle, Loader2, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AccessGate } from './components/AccessGate.tsx';
import { ElementSidebar } from './components/ElementSidebar.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { HistoryView } from './components/HistoryView.tsx';
import { ReviewWorkspace } from './components/ReviewWorkspace.tsx';
import { SummaryView } from './components/SummaryView.tsx';
import { type AppView, MobileNavBar, TopBar } from './components/TopBar.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { createDefaultElements, DEFAULT_GROUPS, FIELD_LIMITS } from './data/elements.ts';
import {
  deleteReviewRecord,
  fetchUserElementsAndGroups,
  fetchUserReviews,
  saveBatchElementConfigs,
  saveElementConfig,
  saveGroupLabel,
  saveReviewResult,
} from './lib/firestoreService.ts';
import {
  loadDailyLimit,
  loadQuotaExhaustedAt,
  saveQuotaExhaustedAt,
} from './lib/quotaTracker.ts';
import type {
  ElementGroup,
  ReportSourceType,
  ReviewAnalysisResult,
  SavedReviewRecord,
  ScoringRubricRow,
  Smk2Element,
  Smk2GroupMeta,
} from './types/smk2.ts';

function AppShell() {
  const { user, isAuthorized, authReady, authError, clearAuthError, signInWithGoogle } = useAuth();

  const [activeView, setActiveView] = useState<AppView>('review');
  const [elements, setElements] = useState<Smk2Element[]>(() => createDefaultElements());
  const [groups, setGroups] = useState<Smk2GroupMeta[]>(() => DEFAULT_GROUPS.map((g) => ({ ...g })));
  const [reviews, setReviews] = useState<SavedReviewRecord[]>([]);
  const [selectedElementId, setSelectedElementId] = useState<string>('A-1-a');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [dailyLimit, setDailyLimit] = useState<number>(() => loadDailyLimit());
  const [quotaExhaustedAt, setQuotaExhaustedAt] = useState<number | null>(() =>
    loadQuotaExhaustedAt()
  );

  const uid = isAuthorized ? (user?.uid ?? null) : null;

  useEffect(() => {
    if (!authReady) return;
    if (!uid) {
      setElements(createDefaultElements());
      setGroups(DEFAULT_GROUPS.map((g) => ({ ...g })));
      setReviews([]);
      setCloudError(null);
      return;
    }

    let cancelled = false;
    setIsLoadingCloud(true);
    setCloudError(null);

    Promise.all([fetchUserElementsAndGroups(uid), fetchUserReviews(uid)])
      .then(([elData, reviewList]) => {
        if (cancelled) return;
        setElements(elData.elements);
        setGroups(elData.groups);
        setReviews(reviewList);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const raw = err instanceof Error ? err.message : String(err);
        let msg = 'Gagal memuat data dari cloud. Silakan coba muat ulang.';
        try {
          const parsed = JSON.parse(raw);
          if (parsed?.error?.includes('Quota exceeded')) {
            msg = 'Kuota harian Firestore tercapai. Data lokal sementara tetap dapat digunakan.';
          } else if (parsed?.error?.includes('Missing or insufficient permissions')) {
            msg = 'Izin akses Firestore ditolak. Pastikan akun Google Anda sudah terverifikasi.';
          }
        } catch {
          // Keep friendly Indonesian message
        }
        setCloudError(msg);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCloud(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, uid]);

  const selectedElement = useMemo(
    () => elements.find((e) => e.elementId === selectedElementId) ?? elements[0],
    [elements, selectedElementId]
  );

  const selectedGroupMeta = useMemo(
    () => groups.find((g) => g.groupId === selectedElement.group) ?? DEFAULT_GROUPS[0],
    [groups, selectedElement.group]
  );

  const handleSaveCriteria = useCallback(
    async (
      element: Smk2Element,
      updates: {
        title: string;
        criteria: string;
        scoringRubric: ScoringRubricRow[];
        maxScore: number;
      }
    ) => {
      if (uid) {
        const updated = await saveElementConfig(uid, element, updates);
        setElements((prev) =>
          prev.map((el) => (el.elementId === updated.elementId ? updated : el))
        );
      } else {
        setElements((prev) =>
          prev.map((el) =>
            el.elementId === element.elementId
              ? {
                  ...el,
                  title: updates.title || `Elemen ${el.code}`,
                  criteria: updates.criteria,
                  scoringRubric: updates.scoringRubric,
                  maxScore: updates.maxScore,
                  isConfigured: updates.criteria.trim().length > 0,
                  updatedAt: new Date(),
                }
              : el
          )
        );
      }
    },
    [uid]
  );

  const handleReviewCompleted = useCallback(
    async (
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
    ) => {
      const now = new Date();
      if (uid) {
        const { review, updatedElement } = await saveReviewResult(uid, element, result, meta);
        setElements((prev) =>
          prev.map((el) => (el.elementId === updatedElement.elementId ? updatedElement : el))
        );
        setReviews((prev) => [review, ...prev]);
      } else {
        const localReview: SavedReviewRecord = {
          ...result,
          id: `local-${Date.now()}`,
          ownerId: 'local',
          elementId: element.elementId,
          elementCode: element.code,
          elementGroup: element.group,
          elementTitle: meta.title,
          criteriaSnapshot: meta.criteria,
          maxScore: meta.maxScore,
          reportSourceType: meta.reportSourceType,
          attachmentName: meta.attachmentName,
          reportExcerpt: meta.reportExcerpt,
          createdAt: now,
        };
        setElements((prev) =>
          prev.map((el) =>
            el.elementId === element.elementId
              ? {
                  ...el,
                  title: meta.title,
                  criteria: meta.criteria,
                  scoringRubric: meta.scoringRubric,
                  maxScore: meta.maxScore,
                  lastScore: result.estimatedScore,
                  lastPercentage: result.percentage,
                  lastStatus: result.complianceLabel,
                  lastReviewedAt: now,
                  updatedAt: now,
                  isConfigured: meta.criteria.trim().length > 0,
                }
              : el
          )
        );
        setReviews((prev) => [localReview, ...prev]);
      }
    },
    [uid]
  );

  const handleUpdateGroupLabel = useCallback(
    async (groupId: ElementGroup, label: string) => {
      if (uid) {
        const saved = await saveGroupLabel(uid, groupId, label);
        setGroups((prev) =>
          prev.map((g) => (g.groupId === groupId ? { ...g, label: saved } : g))
        );
      } else {
        setGroups((prev) =>
          prev.map((g) => (g.groupId === groupId ? { ...g, label } : g))
        );
      }
    },
    [uid]
  );

  const handleImportElements = useCallback(
    async (
      updates: Array<{
        code: string;
        title?: string;
        criteria?: string;
        scoringRubric?: ScoringRubricRow[];
        maxScore?: number;
      }>
    ) => {
      const normalize = (c: string) => c.trim().replaceAll('-', '.').toLowerCase();
      const updateMap = new Map(updates.map((u) => [normalize(u.code), u]));
      const nextElements = elements.map((el) => {
        const u = updateMap.get(normalize(el.code));
        if (!u) return el;
        const nextCriteria = u.criteria !== undefined ? u.criteria : el.criteria;
        const nextRubric = Array.isArray(u.scoringRubric) ? u.scoringRubric : el.scoringRubric;
        const nextMax =
          u.maxScore !== undefined &&
          Number.isFinite(u.maxScore) &&
          u.maxScore >= FIELD_LIMITS.maxScoreMin &&
          u.maxScore <= FIELD_LIMITS.maxScoreMax
            ? u.maxScore
            : el.maxScore;
        return {
          ...el,
          title: u.title && u.title.trim() ? u.title.trim() : el.title,
          criteria: nextCriteria,
          scoringRubric: nextRubric,
          maxScore: nextMax,
          isConfigured: nextCriteria.trim().length > 0,
          updatedAt: new Date(),
        };
      });

      const changed = nextElements.filter((el) => updateMap.has(normalize(el.code)));
      if (uid && changed.length > 0) {
        await saveBatchElementConfigs(uid, changed);
      }
      setElements(nextElements);
    },
    [elements, uid]
  );

  const handleDeleteReview = useCallback(
    async (reviewId: string) => {
      if (uid && !reviewId.startsWith('local-')) {
        await deleteReviewRecord(uid, reviewId);
      }
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    },
    [uid]
  );

  const handleOpenElementFromSummary = (elementId: string) => {
    setSelectedElementId(elementId);
    setActiveView('review');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-6 h-6 animate-spin text-slate-700" />
        <p className="text-xs font-medium">Memeriksa sesi akun...</p>
      </div>
    );
  }

  if (!isAuthorized) {
    return <AccessGate />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <TopBar
        activeView={activeView}
        onChangeView={setActiveView}
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
        showSidebarToggle={activeView === 'review'}
        reviews={reviews}
        dailyLimit={dailyLimit}
        quotaExhaustedAt={quotaExhaustedAt}
        onChangeDailyLimit={setDailyLimit}
        onClearExhaustedFlag={() => {
          saveQuotaExhaustedAt(null);
          setQuotaExhaustedAt(null);
        }}
      />
      <MobileNavBar activeView={activeView} onChangeView={setActiveView} />

      {(authError || cloudError) && (
        <div className="no-print bg-rose-50 border-b border-rose-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError || cloudError}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              clearAuthError();
              setCloudError(null);
            }}
            className="text-rose-700 hover:text-rose-900 cursor-pointer"
            aria-label="Tutup pemberitahuan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeView === 'review' ? (
        <div className="flex flex-1 min-h-0">
          <ElementSidebar
            elements={elements}
            groups={groups}
            selectedElementId={selectedElementId}
            onSelectElement={setSelectedElementId}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />
          <main className="flex-1 min-w-0">
            <ReviewWorkspace
              elements={elements}
              selectedElement={selectedElement}
              groupMeta={selectedGroupMeta}
              isAuthenticated={Boolean(user)}
              isSyncing={isLoadingCloud}
              onSelectElement={setSelectedElementId}
              onSaveCriteria={handleSaveCriteria}
              onReviewCompleted={handleReviewCompleted}
              onSignInPrompt={signInWithGoogle}
              onQuotaExceeded={() => {
                const nowTs = Date.now();
                saveQuotaExhaustedAt(nowTs);
                setQuotaExhaustedAt(nowTs);
              }}
            />
          </main>
        </div>
      ) : activeView === 'summary' ? (
        <main className="flex-1 min-w-0">
          <SummaryView
            elements={elements}
            groups={groups}
            reviews={reviews}
            onOpenElement={handleOpenElementFromSummary}
            onUpdateGroupLabel={handleUpdateGroupLabel}
            onImportElements={handleImportElements}
          />
        </main>
      ) : (
        <main className="flex-1 min-w-0">
          <HistoryView
            reviews={reviews}
            groups={groups}
            isLoading={isLoadingCloud}
            isAuthenticated={Boolean(user)}
            onDeleteReview={handleDeleteReview}
            onSignInPrompt={signInWithGoogle}
          />
        </main>
      )}

      <footer className="no-print border-t border-slate-200 bg-white px-6 py-4 text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2">
        <span>E-Review SMK2 IPP Kalteng-1 · PT. SKS Listrik Kalimantan (IPP3 Kalteng-1 2x100MW)</span>
        <span className="tabular-nums">97 Elemen (A.1.a – E.6.a)</span>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
