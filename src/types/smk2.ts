export type ElementGroup = 'A' | 'B' | 'C' | 'D' | 'E';

export type QualityRating = 'Baik' | 'Cukup' | 'Perlu Ditingkatkan';

export type CriterionStatus = 'terpenuhi' | 'sebagian' | 'belum' | 'missing_evidence';

export type DeficiencySeverity = 'CRITICAL_DEFICIENCY' | 'STATUTORY_RED_FLAG';

export type ImprovementPriority = 'Tinggi' | 'Sedang' | 'Rendah';

export type ReportSourceType = 'text' | 'file' | 'both';

export interface ScoringRubricRow {
  weight: string; // e.g., "0", "1", "3", "7", "9", "10"
  description: string; // e.g., "Terdapat bukti yang menunjukkan 1 kriteria penilaian"
}

export interface Smk2Element {
  elementId: string; // e.g., "A-1-a"
  code: string; // e.g., "A.1.a"
  group: ElementGroup;
  sectionCode: string; // e.g., "A.1"
  orderIndex: number; // 1..97
  title: string;
  criteria: string;
  scoringRubric: ScoringRubricRow[];
  maxScore: number;
  lastScore?: number;
  lastPercentage?: number;
  lastStatus?: string;
  lastReviewedAt?: Date | string | null;
  updatedAt?: Date | string | null;
  isConfigured: boolean;
}

export interface Smk2GroupMeta {
  groupId: ElementGroup;
  label: string;
  count: number;
}

export interface CriterionBreakdownItem {
  criterion: string;
  status: CriterionStatus;
  evidence: string;
  note: string;
}

export interface QualityAspectResult {
  rating: QualityRating;
  note: string;
}

export interface QualityAspects {
  formatting: QualityAspectResult;
  readability: QualityAspectResult;
  completeness: QualityAspectResult;
  evidenceStrength: QualityAspectResult;
}

export interface ImprovementItem {
  priority: ImprovementPriority;
  issue: string;
  suggestion: string;
  artifactNeeded?: string;
  ownerRole?: string;
  acceptanceCriteria?: string;
}

export interface CriticalDeficiencyItem {
  severity: DeficiencySeverity;
  title: string;
  detail: string;
  tierImpact: string;
}

export interface ReviewAnalysisResult {
  estimatedScore: number;
  scaleWeight?: number;
  scaleMax?: number;
  percentage: number;
  complianceLabel: string;
  tierCapped?: boolean;
  executiveSummary: string;
  criteriaBreakdown: CriterionBreakdownItem[];
  criticalDeficiencies?: CriticalDeficiencyItem[];
  qualityAspects: QualityAspects;
  strengths: string[];
  improvements: ImprovementItem[];
  recommendedRevision: string;
}

export interface SavedReviewRecord extends ReviewAnalysisResult {
  id: string;
  ownerId: string;
  elementId: string;
  elementCode: string;
  elementGroup: ElementGroup;
  elementTitle: string;
  criteriaSnapshot: string;
  maxScore: number;
  reportSourceType: ReportSourceType;
  attachmentName: string;
  reportExcerpt: string;
  createdAt: Date | string;
}

export interface ReportAttachment {
  name: string;
  mimeType: 'application/pdf' | 'image/png' | 'image/jpeg' | 'image/webp';
  sizeBytes: number;
  dataBase64: string;
}
