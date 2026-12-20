import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  createDefaultElements,
  DEFAULT_GROUPS,
  FIELD_LIMITS,
  GROUP_ORDER,
  isValidElementIdFormat,
} from '../data/elements.ts';
import type {
  CriticalDeficiencyItem,
  ElementGroup,
  QualityAspectResult,
  QualityRating,
  ReportSourceType,
  ReviewAnalysisResult,
  SavedReviewRecord,
  ScoringRubricRow,
  Smk2Element,
  Smk2GroupMeta,
} from '../types/smk2.ts';
import { db, handleFirestoreError, OperationType } from './firebase.ts';

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'string') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function clampMaxScore(val: number): number {
  if (!Number.isFinite(val)) return 1;
  return Math.max(FIELD_LIMITS.maxScoreMin, Math.min(FIELD_LIMITS.maxScoreMax, Number(val)));
}

function sanitizeRubric(rows: unknown): ScoringRubricRow[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .slice(0, FIELD_LIMITS.rubricRowsMax)
    .map((item) => {
      const r = (item ?? {}) as { weight?: unknown; description?: unknown };
      return {
        weight: clampString(String(r.weight ?? ''), FIELD_LIMITS.rubricWeightMax),
        description: clampString(String(r.description ?? ''), FIELD_LIMITS.rubricDescMax),
      };
    })
    .filter((r) => r.weight.length > 0);
}

export async function syncUserProfile(
  uid: string,
  displayName: string,
  email: string
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const safeDisplayName = clampString(
    displayName || email.split('@')[0] || 'Pengguna',
    FIELD_LIMITS.displayNameMax
  );
  const safeEmail = clampString(email, FIELD_LIMITS.emailMax);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        displayName: safeDisplayName,
        email: safeEmail,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        displayName: safeDisplayName,
        email: safeEmail,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserElementsAndGroups(uid: string): Promise<{
  elements: Smk2Element[];
  groups: Smk2GroupMeta[];
}> {
  const baseElements = createDefaultElements();
  const elementMap = new Map<string, Smk2Element>(
    baseElements.map((el) => [el.elementId, el])
  );
  const groupMap = new Map<ElementGroup, Smk2GroupMeta>(
    DEFAULT_GROUPS.map((g) => [g.groupId, { ...g }])
  );

  const elementsPath = `users/${uid}/elements`;
  try {
    const elQuery = query(
      collection(db, elementsPath),
      where('ownerId', '==', uid),
      limit(120)
    );
    const snapshot = await getDocs(elQuery);
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const elementId = String(data.elementId ?? docSnap.id);
      const base = elementMap.get(elementId);
      if (!base) return;
      const savedRubric = Array.isArray(data.scoringRubric)
        ? sanitizeRubric(data.scoringRubric)
        : base.scoringRubric;
      elementMap.set(elementId, {
        ...base,
        code: typeof data.code === 'string' && data.code.trim() ? data.code : base.code,
        title: typeof data.title === 'string' && data.title.trim() ? data.title : base.title,
        criteria: typeof data.criteria === 'string' ? data.criteria : base.criteria,
        scoringRubric: savedRubric,
        maxScore: typeof data.maxScore === 'number' ? data.maxScore : base.maxScore,
        lastScore: typeof data.lastScore === 'number' ? data.lastScore : undefined,
        lastPercentage: typeof data.lastPercentage === 'number' ? data.lastPercentage : undefined,
        lastStatus: typeof data.lastStatus === 'string' ? data.lastStatus : undefined,
        lastReviewedAt: toDate(data.lastReviewedAt),
        updatedAt: toDate(data.updatedAt),
        isConfigured:
          (typeof data.criteria === 'string' && data.criteria.trim().length > 0) ||
          base.isConfigured,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, elementsPath);
  }

  const groupsPath = `users/${uid}/groups`;
  try {
    const groupQuery = query(
      collection(db, groupsPath),
      where('ownerId', '==', uid),
      limit(10)
    );
    const groupSnap = await getDocs(groupQuery);
    groupSnap.forEach((docSnap) => {
      const data = docSnap.data();
      const gid = data.groupId as ElementGroup;
      if (!GROUP_ORDER.includes(gid)) return;
      const base = groupMap.get(gid);
      if (!base) return;
      groupMap.set(gid, {
        ...base,
        label: typeof data.label === 'string' && data.label.trim() ? data.label : base.label,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, groupsPath);
  }

  const orderedElements = Array.from(elementMap.values()).sort(
    (a, b) => a.orderIndex - b.orderIndex
  );
  const orderedGroups = GROUP_ORDER.map((gid) => groupMap.get(gid)!);

  return { elements: orderedElements, groups: orderedGroups };
}

export async function saveElementConfig(
  uid: string,
  element: Smk2Element,
  updates: {
    title: string;
    criteria: string;
    maxScore: number;
    scoringRubric: ScoringRubricRow[];
  }
): Promise<Smk2Element> {
  if (!isValidElementIdFormat(element.elementId)) {
    throw new Error('Format ID elemen tidak valid.');
  }
  const path = `users/${uid}/elements/${element.elementId}`;
  const ref = doc(db, 'users', uid, 'elements', element.elementId);

  const safeTitle = clampString(updates.title, FIELD_LIMITS.titleMax) || `Elemen ${element.code}`;
  const safeCriteria = updates.criteria.slice(0, FIELD_LIMITS.criteriaMax);
  const safeMaxScore = clampMaxScore(updates.maxScore);
  const safeRubric = sanitizeRubric(updates.scoringRubric);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        title: safeTitle,
        criteria: safeCriteria,
        scoringRubric: safeRubric,
        maxScore: safeMaxScore,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        elementId: element.elementId,
        code: element.code,
        group: element.group,
        orderIndex: element.orderIndex,
        title: safeTitle,
        criteria: safeCriteria,
        scoringRubric: safeRubric,
        maxScore: safeMaxScore,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  return {
    ...element,
    title: safeTitle,
    criteria: safeCriteria,
    scoringRubric: safeRubric,
    maxScore: safeMaxScore,
    isConfigured: safeCriteria.trim().length > 0,
    updatedAt: new Date(),
  };
}

export async function saveGroupLabel(
  uid: string,
  groupId: ElementGroup,
  label: string
): Promise<string> {
  const safeLabel = clampString(label, FIELD_LIMITS.groupLabelMax) || `Kelompok ${groupId}`;
  const path = `users/${uid}/groups/${groupId}`;
  const ref = doc(db, 'users', uid, 'groups', groupId);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        label: safeLabel,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        groupId,
        label: safeLabel,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  return safeLabel;
}

export async function saveBatchElementConfigs(
  uid: string,
  elements: Smk2Element[]
): Promise<void> {
  const path = `users/${uid}/elements`;
  try {
    const existingSnap = await getDocs(
      query(collection(db, path), where('ownerId', '==', uid), limit(120))
    );
    const existingIds = new Set<string>();
    existingSnap.forEach((d) => existingIds.add(d.id));

    const batch = writeBatch(db);
    for (const el of elements) {
      if (!isValidElementIdFormat(el.elementId)) continue;
      const ref = doc(db, 'users', uid, 'elements', el.elementId);
      const safeTitle = clampString(el.title, FIELD_LIMITS.titleMax) || `Elemen ${el.code}`;
      const safeCriteria = (el.criteria ?? '').slice(0, FIELD_LIMITS.criteriaMax);
      const safeMaxScore = clampMaxScore(el.maxScore);
      const safeRubric = sanitizeRubric(el.scoringRubric);
      if (existingIds.has(el.elementId)) {
        batch.update(ref, {
          title: safeTitle,
          criteria: safeCriteria,
          scoringRubric: safeRubric,
          maxScore: safeMaxScore,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, {
          ownerId: uid,
          elementId: el.elementId,
          code: el.code,
          group: el.group,
          orderIndex: el.orderIndex,
          title: safeTitle,
          criteria: safeCriteria,
          scoringRubric: safeRubric,
          maxScore: safeMaxScore,
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveReviewResult(
  uid: string,
  element: Smk2Element,
  analysis: ReviewAnalysisResult,
  meta: {
    title: string;
    criteria: string;
    scoringRubric: ScoringRubricRow[];
    maxScore: number;
    reportSourceType: ReportSourceType;
    attachmentName: string;
    reportExcerpt: string;
  }
): Promise<{ review: SavedReviewRecord; updatedElement: Smk2Element }> {
  const safeTitle = clampString(meta.title, FIELD_LIMITS.titleMax) || `Elemen ${element.code}`;
  const safeCriteria = meta.criteria.slice(0, FIELD_LIMITS.criteriaMax);
  const safeRubric = sanitizeRubric(meta.scoringRubric);
  const safeMaxScore = clampMaxScore(meta.maxScore);
  const safeScore = Math.max(
    0,
    Math.min(safeMaxScore, Math.round((Number(analysis.estimatedScore) || 0) * 1000) / 1000)
  );
  const safeScaleMax =
    typeof analysis.scaleMax === 'number' && Number.isFinite(analysis.scaleMax) && analysis.scaleMax >= 0.01
      ? Math.min(1000, Math.round(analysis.scaleMax * 1000) / 1000)
      : undefined;
  const safeScaleWeight =
    typeof analysis.scaleWeight === 'number' && Number.isFinite(analysis.scaleWeight) && analysis.scaleWeight >= 0
      ? Math.min(1000, Math.round(analysis.scaleWeight * 1000) / 1000)
      : undefined;
  const safePercentage = Math.max(0, Math.min(100, Math.round((safeScore / safeMaxScore) * 1000) / 10));
  const safeCompliance = clampString(analysis.complianceLabel, 60) || 'Cukup Sesuai';

  const sanitizedBreakdown = analysis.criteriaBreakdown
    .slice(0, FIELD_LIMITS.criteriaBreakdownMax)
    .map((b) => ({
      criterion: String(b.criterion ?? '').slice(0, 400),
      status:
        b.status === 'terpenuhi' ||
        b.status === 'sebagian' ||
        b.status === 'belum' ||
        b.status === 'missing_evidence'
          ? b.status
          : 'sebagian',
      evidence: String(b.evidence ?? '').slice(0, 600),
      note: String(b.note ?? '').slice(0, 600),
    }));

  const sanitizeAspect = (aspect: { rating: string; note: string }): QualityAspectResult => {
    const rating: QualityRating =
      aspect.rating === 'Baik' || aspect.rating === 'Cukup' || aspect.rating === 'Perlu Ditingkatkan'
        ? aspect.rating
        : 'Cukup';
    return {
      rating,
      note: String(aspect.note ?? '').slice(0, FIELD_LIMITS.aspectNoteMax),
    };
  };

  const sanitizedQualityAspects = {
    formatting: sanitizeAspect(analysis.qualityAspects.formatting),
    readability: sanitizeAspect(analysis.qualityAspects.readability),
    completeness: sanitizeAspect(analysis.qualityAspects.completeness),
    evidenceStrength: sanitizeAspect(analysis.qualityAspects.evidenceStrength),
  };

  const sanitizedDeficiencies: CriticalDeficiencyItem[] = Array.isArray(
    analysis.criticalDeficiencies
  )
    ? analysis.criticalDeficiencies.slice(0, 15).map((d) => ({
        severity:
          d.severity === 'STATUTORY_RED_FLAG' ? 'STATUTORY_RED_FLAG' : 'CRITICAL_DEFICIENCY',
        title: String(d.title ?? '').slice(0, 200),
        detail: String(d.detail ?? '').slice(0, 600),
        tierImpact: String(d.tierImpact ?? '').slice(0, 300),
      }))
    : [];

  const safeTierCapped = Boolean(analysis.tierCapped);

  const sanitizedStrengths = analysis.strengths
    .slice(0, FIELD_LIMITS.strengthsMax)
    .map((s) => String(s ?? '').slice(0, 500));

  const sanitizedImprovements = analysis.improvements
    .slice(0, FIELD_LIMITS.improvementsMax)
    .map((imp) => ({
      priority:
        imp.priority === 'Tinggi' || imp.priority === 'Sedang' || imp.priority === 'Rendah'
          ? imp.priority
          : 'Sedang',
      issue: String(imp.issue ?? '').slice(0, 500),
      suggestion: String(imp.suggestion ?? '').slice(0, 800),
      artifactNeeded: String(imp.artifactNeeded ?? '').slice(0, 300),
      ownerRole: String(imp.ownerRole ?? '').slice(0, 160),
      acceptanceCriteria: String(imp.acceptanceCriteria ?? '').slice(0, 400),
    }));

  const reviewPayload: Record<string, unknown> = {
    ownerId: uid,
    elementId: element.elementId,
    elementCode: element.code,
    elementGroup: element.group,
    elementTitle: safeTitle,
    criteriaSnapshot: safeCriteria,
    maxScore: safeMaxScore,
    estimatedScore: safeScore,
    ...(safeScaleWeight !== undefined ? { scaleWeight: safeScaleWeight } : {}),
    ...(safeScaleMax !== undefined ? { scaleMax: safeScaleMax } : {}),
    percentage: safePercentage,
    complianceLabel: safeCompliance,
    tierCapped: safeTierCapped,
    criticalDeficiencies: sanitizedDeficiencies,
    executiveSummary:
      clampString(analysis.executiveSummary, FIELD_LIMITS.executiveSummaryMax) ||
      'Analisis selesai.',
    criteriaBreakdown: sanitizedBreakdown,
    qualityAspects: sanitizedQualityAspects,
    strengths: sanitizedStrengths,
    improvements: sanitizedImprovements,
    recommendedRevision: String(analysis.recommendedRevision ?? '').slice(
      0,
      FIELD_LIMITS.recommendedRevisionMax
    ),
    reportSourceType: meta.reportSourceType,
    attachmentName: String(meta.attachmentName ?? '').slice(0, FIELD_LIMITS.attachmentNameMax),
    reportExcerpt: String(meta.reportExcerpt ?? '').slice(0, FIELD_LIMITS.reportExcerptMax),
    createdAt: serverTimestamp(),
  };

  const reviewsPath = `users/${uid}/reviews`;
  let reviewId = '';
  try {
    const docRef = await addDoc(collection(db, reviewsPath), reviewPayload);
    reviewId = docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, reviewsPath);
  }

  const elementPath = `users/${uid}/elements/${element.elementId}`;
  const elementRef = doc(db, 'users', uid, 'elements', element.elementId);
  try {
    const snap = await getDoc(elementRef);
    if (snap.exists()) {
      await updateDoc(elementRef, {
        title: safeTitle,
        criteria: safeCriteria,
        scoringRubric: safeRubric,
        maxScore: safeMaxScore,
        lastScore: safeScore,
        lastPercentage: safePercentage,
        lastStatus: safeCompliance,
        lastReviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(elementRef, {
        ownerId: uid,
        elementId: element.elementId,
        code: element.code,
        group: element.group,
        orderIndex: element.orderIndex,
        title: safeTitle,
        criteria: safeCriteria,
        scoringRubric: safeRubric,
        maxScore: safeMaxScore,
        lastScore: safeScore,
        lastPercentage: safePercentage,
        lastStatus: safeCompliance,
        lastReviewedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, elementPath);
  }

  const now = new Date();
  return {
    review: {
      id: reviewId,
      ownerId: uid,
      elementId: element.elementId,
      elementCode: element.code,
      elementGroup: element.group,
      elementTitle: safeTitle,
      criteriaSnapshot: safeCriteria,
      maxScore: safeMaxScore,
      estimatedScore: safeScore,
      ...(safeScaleWeight !== undefined ? { scaleWeight: safeScaleWeight } : {}),
      ...(safeScaleMax !== undefined ? { scaleMax: safeScaleMax } : {}),
      percentage: safePercentage,
      complianceLabel: safeCompliance,
      tierCapped: safeTierCapped,
      criticalDeficiencies: sanitizedDeficiencies,
      executiveSummary: String(reviewPayload.executiveSummary),
      criteriaBreakdown: sanitizedBreakdown,
      qualityAspects: sanitizedQualityAspects,
      strengths: sanitizedStrengths,
      improvements: sanitizedImprovements,
      recommendedRevision: String(reviewPayload.recommendedRevision),
      reportSourceType: meta.reportSourceType,
      attachmentName: String(reviewPayload.attachmentName),
      reportExcerpt: String(reviewPayload.reportExcerpt),
      createdAt: now,
    },
    updatedElement: {
      ...element,
      title: safeTitle,
      criteria: safeCriteria,
      scoringRubric: safeRubric,
      maxScore: safeMaxScore,
      lastScore: safeScore,
      lastPercentage: safePercentage,
      lastStatus: safeCompliance,
      lastReviewedAt: now,
      updatedAt: now,
      isConfigured: safeCriteria.trim().length > 0,
    },
  };
}

export async function fetchUserReviews(uid: string): Promise<SavedReviewRecord[]> {
  const path = `users/${uid}/reviews`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ownerId: String(data.ownerId ?? uid),
        elementId: String(data.elementId ?? ''),
        elementCode: String(data.elementCode ?? ''),
        elementGroup: (data.elementGroup as ElementGroup) ?? 'A',
        elementTitle: String(data.elementTitle ?? ''),
        criteriaSnapshot: String(data.criteriaSnapshot ?? ''),
        maxScore: Number(data.maxScore ?? 1),
        estimatedScore: Number(data.estimatedScore ?? 0),
        scaleWeight: typeof data.scaleWeight === 'number' ? data.scaleWeight : undefined,
        scaleMax: typeof data.scaleMax === 'number' ? data.scaleMax : undefined,
        percentage: Number(data.percentage ?? 0),
        complianceLabel: String(data.complianceLabel ?? ''),
        tierCapped: typeof data.tierCapped === 'boolean' ? data.tierCapped : undefined,
        criticalDeficiencies: Array.isArray(data.criticalDeficiencies)
          ? (data.criticalDeficiencies as CriticalDeficiencyItem[])
          : undefined,
        executiveSummary: String(data.executiveSummary ?? ''),
        criteriaBreakdown: Array.isArray(data.criteriaBreakdown) ? data.criteriaBreakdown : [],
        qualityAspects: data.qualityAspects,
        strengths: Array.isArray(data.strengths) ? data.strengths : [],
        improvements: Array.isArray(data.improvements) ? data.improvements : [],
        recommendedRevision: String(data.recommendedRevision ?? ''),
        reportSourceType: (data.reportSourceType as ReportSourceType) ?? 'text',
        attachmentName: String(data.attachmentName ?? ''),
        reportExcerpt: String(data.reportExcerpt ?? ''),
        createdAt: toDate(data.createdAt) ?? new Date(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteReviewRecord(uid: string, reviewId: string): Promise<void> {
  const path = `users/${uid}/reviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
