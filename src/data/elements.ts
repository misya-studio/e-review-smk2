import type {
  ElementGroup,
  ScoringRubricRow,
  Smk2Element,
  Smk2GroupMeta,
} from '../types/smk2.ts';
import { SMK2_PRESETS_2025 } from './smk2Presets2025.ts';

export const GROUP_ORDER: ElementGroup[] = ['A', 'B', 'C', 'D', 'E'];

export const DEFAULT_GROUP_LABELS: Record<ElementGroup, string> = {
  A: 'Penetapan Kebijakan Badan Usaha Terkait Keselamatan Ketenagalistrikan',
  B: 'Penetapan Organisasi SMK2',
  C: 'Perencanaan Pemenuhan Kebijakan Keselamatan Ketenagalistrikan',
  D: 'Pelaksanaan Kebijakan Keselamatan Ketenagalistrikan',
  E: 'Evaluasi dan Tindak Lanjut Penerapan Keselamatan Ketenagalistrikan',
};

/**
 * Standard SMK2 scoring weight & description template matching the user's screenshot.
 */
export const DEFAULT_SMK2_RUBRIC: ScoringRubricRow[] = [
  { weight: '0', description: 'Tidak ada bukti yang menunjukkan kriteria penilaian' },
  { weight: '1', description: 'Terdapat bukti yang menunjukkan 1 kriteria penilaian' },
  { weight: '3', description: 'Terdapat bukti yang menunjukkan 2 s.d. 3 kriteria penilaian' },
  { weight: '7', description: 'Terdapat bukti yang menunjukkan 4 kriteria penilaian' },
  { weight: '9', description: 'Terdapat bukti yang menunjukkan 5 kriteria penilaian' },
  { weight: '10', description: 'Terdapat bukti yang menunjukkan seluruh kriteria penilaian' },
];

/**
 * Exact 97-element hierarchy verified directly from the user's SMK2 document list:
 * A: 17 (A.1.a–A.4.h)
 * B: 13 (B.1.a–B.2.i)
 * C: 18 (C.1.a–C.4.c)
 * D: 43 (D.1.a–D.10.a)
 * E:  6 (E.1.a–E.6.a)
 * Total = 97 elements.
 */
interface GroupSectionSpec {
  section: number;
  items: string[];
}

const HIERARCHY_SPEC: Record<ElementGroup, GroupSectionSpec[]> = {
  A: [
    { section: 1, items: ['a', 'b', 'c'] },
    { section: 2, items: ['a', 'b', 'c', 'd'] },
    { section: 3, items: ['a', 'b'] },
    { section: 4, items: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] },
  ],
  B: [
    { section: 1, items: ['a', 'b', 'c', 'd'] },
    { section: 2, items: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'] },
  ],
  C: [
    { section: 1, items: ['a'] },
    { section: 2, items: ['a', 'b', 'c', 'd', 'e'] },
    { section: 3, items: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'] },
    { section: 4, items: ['a', 'b', 'c'] },
  ],
  D: [
    { section: 1, items: ['a', 'b', 'c', 'd', 'e', 'f'] },
    { section: 2, items: ['a', 'b', 'c', 'd', 'e'] },
    { section: 3, items: ['a', 'b', 'c', 'd'] },
    { section: 4, items: ['a', 'b', 'c', 'd', 'e'] },
    { section: 5, items: ['a', 'b', 'c', 'd', 'e'] },
    { section: 6, items: ['a', 'b', 'c', 'd', 'e', 'f'] },
    { section: 7, items: ['a', 'b', 'c', 'd', 'e'] },
    { section: 8, items: ['a', 'b', 'c', 'd'] },
    { section: 9, items: ['a', 'b'] },
    { section: 10, items: ['a'] },
  ],
  E: [
    { section: 1, items: ['a'] },
    { section: 2, items: ['a'] },
    { section: 3, items: ['a'] },
    { section: 4, items: ['a'] },
    { section: 5, items: ['a'] },
    { section: 6, items: ['a'] },
  ],
};

export const GROUP_COUNTS: Record<ElementGroup, number> = {
  A: HIERARCHY_SPEC.A.reduce((sum, s) => sum + s.items.length, 0), // 17
  B: HIERARCHY_SPEC.B.reduce((sum, s) => sum + s.items.length, 0), // 13
  C: HIERARCHY_SPEC.C.reduce((sum, s) => sum + s.items.length, 0), // 18
  D: HIERARCHY_SPEC.D.reduce((sum, s) => sum + s.items.length, 0), // 43
  E: HIERARCHY_SPEC.E.reduce((sum, s) => sum + s.items.length, 0), // 6
};

export const TOTAL_ELEMENTS =
  GROUP_COUNTS.A + GROUP_COUNTS.B + GROUP_COUNTS.C + GROUP_COUNTS.D + GROUP_COUNTS.E; // 97

export const DEFAULT_GROUPS: Smk2GroupMeta[] = GROUP_ORDER.map((groupId) => ({
  groupId,
  label: DEFAULT_GROUP_LABELS[groupId],
  count: GROUP_COUNTS[groupId],
}));

export function createDefaultElements(): Smk2Element[] {
  const elements: Smk2Element[] = [];
  let orderIndex = 1;

  for (const group of GROUP_ORDER) {
    for (const sec of HIERARCHY_SPEC[group]) {
      for (const letter of sec.items) {
        const elementId = `${group}-${sec.section}-${letter}`;
        const code = `${group}.${sec.section}.${letter}`;
        const preset = SMK2_PRESETS_2025[elementId];
        elements.push({
          elementId,
          code,
          group,
          sectionCode: `${group}.${sec.section}`,
          orderIndex,
          title: preset?.title ?? `Elemen ${code}`,
          criteria: preset?.criteria ?? '',
          scoringRubric: preset ? preset.scoringRubric.map((r) => ({ ...r })) : [],
          maxScore: preset?.maxScore ?? 1,
          isConfigured: Boolean(preset?.criteria.trim()),
        });
        orderIndex += 1;
      }
    }
  }

  return elements;
}

export function isValidElementIdFormat(id: string): boolean {
  return /^[A-E]-[0-9]{1,2}(-[a-z0-9]{1,3})?$/.test(id);
}

export function isValidElementCodeFormat(code: string): boolean {
  return /^[A-E]\.[0-9]{1,2}(\.[a-z0-9]{1,3})?$/.test(code);
}

export const FIELD_LIMITS = {
  displayNameMax: 120,
  emailMax: 200,
  titleMax: 180,
  criteriaMax: 5000,
  groupLabelMax: 120,
  maxScoreMin: 0.01,
  maxScoreMax: 1000,
  rubricRowsMax: 20,
  rubricWeightMax: 32,
  rubricDescMax: 600,
  executiveSummaryMax: 2000,
  recommendedRevisionMax: 3000,
  attachmentNameMax: 240,
  reportExcerptMax: 12000,
  criteriaBreakdownMax: 30,
  strengthsMax: 20,
  improvementsMax: 20,
  aspectNoteMax: 600,
} as const;

export function parseNumericWeight(weight: string): number | null {
  const cleaned = String(weight ?? '').trim().replace(',', '.');
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function getRubricMaxScale(rubric: ScoringRubricRow[]): number {
  let max = 0;
  for (const row of rubric) {
    const num = parseNumericWeight(row.weight);
    if (num !== null && num > max) {
      max = num;
    }
  }
  return max > 0 ? max : 10;
}

export function roundScore(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.round(val * 1000) / 1000;
}

export function calculateElementScoreFromWeight(
  weightValue: number,
  maxScale: number,
  elementMaxScore: number
): number {
  if (!Number.isFinite(weightValue) || !Number.isFinite(maxScale) || maxScale <= 0) return 0;
  if (!Number.isFinite(elementMaxScore) || elementMaxScore <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, weightValue / maxScale));
  return roundScore(ratio * elementMaxScore);
}

export function formatScoreValue(val: number): string {
  if (!Number.isFinite(val)) return '0';
  return String(roundScore(val));
}
