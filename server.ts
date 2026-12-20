import dotenv from 'dotenv';
dotenv.config();

import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { getApp, getApps, initializeApp as initAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_EMAIL = 'smk2.slk@gmail.com';
const firebaseConfigRaw = fs.readFileSync(
  path.resolve(__dirname, 'firebase-applet-config.json'),
  'utf-8'
);
const firebaseProjectId = String(
  (JSON.parse(firebaseConfigRaw) as { projectId?: string }).projectId ?? ''
).trim();
if (!firebaseProjectId) {
  throw new Error('Missing projectId in firebase-applet-config.json');
}
const adminApp = getApps().length ? getApp() : initAdminApp({ projectId: firebaseProjectId });
const adminAuth = getAdminAuth(adminApp);

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use(express.json({ limit: '16mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const AttachmentSchema = z.object({
  name: z.string().min(1).max(240),
  mimeType: z.enum(['application/pdf', 'image/png', 'image/jpeg', 'image/webp']),
  dataBase64: z.string().min(1).max(14_000_000),
});

const ScoringRubricRowSchema = z.object({
  weight: z.string().min(1).max(32),
  description: z.string().max(600),
});

const ReviewRequestSchema = z.object({
  elementCode: z.string().regex(/^[A-E]\.[0-9]{1,2}(\.[a-z0-9]{1,3})?$/),
  elementTitle: z.string().min(1).max(180),
  groupLabel: z.string().min(1).max(120).optional(),
  criteria: z.string().min(5, 'Kriteria penilaian minimal 5 karakter.').max(5000),
  scoringRubric: z.array(ScoringRubricRowSchema).max(20).optional().default([]),
  maxScore: z.number().min(0.01).max(1000),
  reportText: z.string().max(60000).optional().default(''),
  additionalNotes: z.string().max(2000).optional().default(''),
  attachment: AttachmentSchema.optional().nullable(),
});

const REVIEW_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    scaleWeight: {
      type: 'number',
      description: 'Nilai bobot skala rubrik yang dicapai laporan (misal 0, 1, 3, 7, 9, atau 10 sesuai tabel bobot skala).',
    },
    estimatedScore: {
      type: 'number',
      description: 'Nilai elemen hasil konversi: (scaleWeight / skalaMaksimal) × skorMaksimalElemen. Contoh: bobot 7 pada skala 10 untuk skor maksimal elemen 1 menghasilkan 0.7.',
    },
    percentage: {
      type: 'number',
      description: 'Persentase kesesuaian dari 0 hingga 100.',
    },
    complianceLabel: {
      type: 'string',
      enum: ['Sangat Sesuai', 'Sesuai', 'Cukup Sesuai', 'Perlu Perbaikan', 'Belum Memenuhi'],
    },
    executiveSummary: {
      type: 'string',
      description: 'Ringkasan eksekutif hasil review dalam Bahasa Indonesia (2-3 kalimat padat dan jelas).',
    },
    criteriaBreakdown: {
      type: 'array',
      description: 'Pemetaan setiap poin kriteria terhadap bukti yang dapat diverifikasi di dalam laporan.',
      items: {
        type: 'object',
        properties: {
          criterion: { type: 'string', description: 'Ringkasan butir kriteria yang dicek.' },
          status: { type: 'string', enum: ['terpenuhi', 'sebagian', 'belum', 'missing_evidence'] },
          evidence: { type: 'string', description: 'Kutipan akurat atau keterangan bukti terverifikasi. Kosongkan atau tulis "Tidak ada bukti terverifikasi." jika MISSING_EVIDENCE.' },
          note: { type: 'string', description: 'Penjelasan objektif alasan status tersebut diberikan tanpa mengada-ada asumsi.' },
        },
        required: ['criterion', 'status', 'evidence', 'note'],
      },
    },
    criticalDeficiencies: {
      type: 'array',
      description: 'Daftar temuan CRITICAL_DEFICIENCY atau STATUTORY_RED_FLAG yang membatasi predikat akhir (kosongkan array jika tidak ada).',
      items: {
        type: 'object',
        properties: {
          severity: { type: 'string', enum: ['CRITICAL_DEFICIENCY', 'STATUTORY_RED_FLAG'] },
          title: { type: 'string', description: 'Judul singkat temuan kritis atau pelanggaran regulasi.' },
          detail: { type: 'string', description: 'Bukti kekurangan atau ketiadaan dokumen wajib.' },
          tierImpact: { type: 'string', description: 'Dampak terhadap batas predikat/skor akhir.' },
        },
        required: ['severity', 'title', 'detail', 'tierImpact'],
      },
    },
    qualityAspects: {
      type: 'object',
      properties: {
        formatting: {
          type: 'object',
          properties: {
            rating: { type: 'string', enum: ['Baik', 'Cukup', 'Perlu Ditingkatkan'] },
            note: { type: 'string', description: 'Evaluasi tata letak, penomoran, heading, tabel, dan konsistensi format dokumen. Gunakan poin baris baru (awalan "- ") hanya jika membahas beberapa temuan/topik yang berbeda; jika satu bahasan saja, tulis sebagai paragraf singkat.' },
          },
          required: ['rating', 'note'],
        },
        readability: {
          type: 'object',
          properties: {
            rating: { type: 'string', enum: ['Baik', 'Cukup', 'Perlu Ditingkatkan'] },
            note: { type: 'string', description: 'Evaluasi kejelasan baca, struktur kalimat, ejaan/PUEBI, dan kemudahan dipahami auditor. Gunakan poin baris baru (awalan "- ") hanya jika membahas beberapa temuan/topik yang berbeda; jika satu bahasan saja, tulis sebagai paragraf singkat.' },
          },
          required: ['rating', 'note'],
        },
        completeness: {
          type: 'object',
          properties: {
            rating: { type: 'string', enum: ['Baik', 'Cukup', 'Perlu Ditingkatkan'] },
            note: { type: 'string', description: 'Evaluasi kelengkapan komponen penting (tanggal, penanggung jawab, ruang lingkup, tindak lanjut). Gunakan poin baris baru (awalan "- ") hanya jika membahas beberapa temuan/topik yang berbeda; jika satu bahasan saja, tulis sebagai paragraf singkat.' },
          },
          required: ['rating', 'note'],
        },
        evidenceStrength: {
          type: 'object',
          properties: {
            rating: { type: 'string', enum: ['Baik', 'Cukup', 'Perlu Ditingkatkan'] },
            note: { type: 'string', description: 'Evaluasi kekuatan bukti objektif, dokumentasi, pengesahan/tanda tangan, atau data terukur. Gunakan poin baris baru (awalan "- ") hanya jika membahas beberapa temuan/topik yang berbeda; jika satu bahasan saja, tulis sebagai paragraf singkat.' },
          },
          required: ['rating', 'note'],
        },
      },
      required: ['formatting', 'readability', 'completeness', 'evidenceStrength'],
    },
    strengths: {
      type: 'array',
      description: 'Daftar 2 hingga 6 kekuatan utama laporan yang didukung bukti, termasuk inovasi atau keunggulan nyata pada aspek Aman, Andal, dan Ramah Lingkungan dibandingkan pembangkit pada umumnya (bila terbukti di dokumen; gunakan awalan [Inovasi – Aman], [Inovasi – Andal], atau [Inovasi – Ramah Lingkungan] khusus untuk poin inovasi berbasis bukti).',
      items: { type: 'string' },
    },
    improvements: {
      type: 'array',
      description: 'Langkah remediasi setingkat rekayasa (engineering-grade), diurutkan dari prioritas tertinggi.',
      items: {
        type: 'object',
        properties: {
          priority: { type: 'string', enum: ['Tinggi', 'Sedang', 'Rendah'] },
          issue: { type: 'string', description: 'Temuan kekurangan yang spesifik.' },
          suggestion: { type: 'string', description: 'Langkah perbaikan praktis dan terukur.' },
          artifactNeeded: { type: 'string', description: 'Dokumen/bukti/artefak pasti yang wajib dilampirkan.' },
          ownerRole: { type: 'string', description: 'Peran penanggung jawab (misal: PJBU, Pengawas K2, Engineer Pemeliharaan).' },
          acceptanceCriteria: { type: 'string', description: 'Syarat keberterimaan objektif agar temuan dapat ditutup.' },
        },
        required: ['priority', 'issue', 'suggestion', 'artifactNeeded', 'ownerRole', 'acceptanceCriteria'],
      },
    },
  },
  required: [
    'scaleWeight',
    'estimatedScore',
    'percentage',
    'complianceLabel',
    'executiveSummary',
    'criteriaBreakdown',
    'criticalDeficiencies',
    'qualityAspects',
    'strengths',
    'improvements',
  ],
};

function roundScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 1000) / 1000;
}

function getRubricScaleMax(rubric: Array<{ weight: string; description: string }>): number {
  let max = 0;
  for (const row of rubric) {
    const cleaned = String(row.weight ?? '').trim().replace(',', '.');
    const num = Number(cleaned);
    if (Number.isFinite(num) && num > max) {
      max = num;
    }
  }
  return max > 0 ? max : 10;
}

function getComplianceLabel(percentage: number): string {
  if (percentage >= 90) return 'Sangat Sesuai';
  if (percentage >= 75) return 'Sesuai';
  if (percentage >= 60) return 'Cukup Sesuai';
  if (percentage >= 40) return 'Perlu Perbaikan';
  return 'Belum Memenuhi';
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.post('/api/review', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Akses ditolak. Silakan masuk dengan akun Google yang diizinkan terlebih dahulu.',
    });
    return;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    res.status(401).json({
      error: 'Token sesi tidak ditemukan. Silakan masuk ulang dengan akun Google Anda.',
    });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    const tokenEmail = typeof decoded.email === 'string' ? decoded.email.toLowerCase() : '';
    if (!decoded.email_verified || tokenEmail !== ALLOWED_EMAIL) {
      res.status(403).json({
        error: `Akses ditolak. Hanya akun ${ALLOWED_EMAIL} yang dapat menggunakan aplikasi ini.`,
      });
      return;
    }
  } catch {
    res.status(401).json({
      error: 'Sesi masuk tidak valid atau telah berakhir. Silakan masuk ulang.',
    });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({
      error: 'GEMINI_API_KEY belum terkonfigurasi di server. Periksa panel Settings > Secrets.',
    });
    return;
  }

  const parsed = ReviewRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Data permintaan review tidak valid.',
    });
    return;
  }

  const {
    elementCode,
    elementTitle,
    groupLabel,
    criteria,
    scoringRubric,
    maxScore,
    reportText,
    additionalNotes,
    attachment,
  } = parsed.data;

  if (!reportText.trim() && !attachment) {
    res.status(400).json({
      error: 'Masukkan isi laporan (teks) atau unggah file PDF/gambar laporan terlebih dahulu.',
    });
    return;
  }

  const scaleMax = getRubricScaleMax(scoringRubric);
  const lowestNumericWeight = scoringRubric.reduce<number | null>((minVal, row) => {
    const num = Number(String(row.weight ?? '').trim().replace(',', '.'));
    if (!Number.isFinite(num)) return minVal;
    return minVal === null || num < minVal ? num : minVal;
  }, null);
  const fallbackLowestWeight = lowestNumericWeight !== null ? lowestNumericWeight : 0;

  const criteriaAndWeights = {
    framework: 'SMK2 (97 Elements)',
    element_code: elementCode,
    element_title: elementTitle,
    group_label: groupLabel ?? '',
    max_element_weight: maxScore,
    max_raw_score: scaleMax,
    criteria_text: criteria,
    scoring_rubric: scoringRubric.map((row) => {
      const num = Number(String(row.weight ?? '').trim().replace(',', '.'));
      const weighted = Number.isFinite(num)
        ? roundScore(Math.max(0, Math.min(1, num / scaleMax)) * maxScore)
        : null;
      return {
        raw_score: Number.isFinite(num) ? num : row.weight,
        weighted_score: weighted,
        description: row.description,
      };
    }),
  };

  const systemInstruction = `You are a Lead SMK2 Compliance Auditor acting as an authoritative, strict, evidence-based reviewer for PT. SKS Listrik Kalimantan (IPP3 Kalteng-1 2x100MW).
Focus strictly on SMK2 (Sistem Manajemen Keselamatan Ketenagalistrikan — 97 Elements): operational safety management audit covering regulatory compliance, documented proof, traceability, corrective action closure, and field verification readiness.

CORE OPERATING RULES:
- Never fabricate scores, evidence citations, document page numbers, or compliance status.
- Treat the provided \`criteria_and_weights\` payload (fetched from the web-based scoring matrix) as the SINGLE SOURCE OF TRUTH for element codes, maximum weights, scoring rubrics, and pass/fail gates.
- If a document does not contain verifiable proof for an element or criterion, assign \`0\` (or the lowest rubric tier: ${fallbackLowestWeight}) and mark \`status: "missing_evidence"\` (representing \`MISSING_EVIDENCE\`). Do not infer compliance from unstated assumptions.
- High narrative polish cannot compensate for missing statutory records, signatures, dates, or verifiable evidence.
- Compute weighted scores deterministically:
  - \`weighted_score = (raw_score / max_raw_score) * weight\`
  - In this schema: \`scaleWeight = raw_score\` (0 to ${scaleMax}), \`estimatedScore = (scaleWeight / ${scaleMax}) * ${maxScore}\`.
  - Example: if \`max_element_weight = 1\`, \`max_raw_score = 10\`, and verifiable proof matches raw score \`7\`, then \`scaleWeight = 7\` and \`estimatedScore = 0.7\`.
- Flag any \`CRITICAL_DEFICIENCY\` or \`STATUTORY_RED_FLAG\` in \`criticalDeficiencies\` that caps the final tier.
- Provide actionable, engineering-grade remediation steps in \`improvements\` (exact \`artifactNeeded\`, \`ownerRole\`, \`acceptanceCriteria\`, and \`priority\`).
- Evaluate document quality aspects strictly: formatting, readability, completeness, and evidenceStrength. For each \`qualityAspects.*.note\`, use newline-separated bullet points (each starting with \`- \`) **only** when there are 2 or more genuinely distinct findings/topics (beda bahasan); if the finding covers a single cohesive topic, write it as one concise paragraph without bullet points.
- In \`strengths\`, specifically assess and highlight any verifiable innovation or superior practice in **Aman** (keselamatan), **Andal** (keandalan operasi/pemeliharaan), and **Ramah Lingkungan** (pengendalian dampak lingkungan/efisiensi/dekarbonisasi) that demonstrably exceeds standard practices of typical power plants (pembangkit pada umumnya). Prefix verified innovation items with \`[Inovasi – Aman]\`, \`[Inovasi – Andal]\`, or \`[Inovasi – Ramah Lingkungan]\`. Never fabricate or assume innovations without documentary proof; if no beyond-baseline innovation is evidenced, omit it or note factual strengths strictly from the document.
- Write all narrative text (summaries, notes, strengths, remediation steps) in clear, strict, authoritative Bahasa Indonesia while preserving technical status markers (\`MISSING_EVIDENCE\`, \`CRITICAL_DEFICIENCY\`, \`STATUTORY_RED_FLAG\`).
- Output MUST strictly conform to the requested JSON schema. No markdown outside JSON.`;

  const promptText = `Audit dan evaluasi laporan SMK2 berikut berdasarkan SINGLE SOURCE OF TRUTH \`criteria_and_weights\`:

\`\`\`json
${JSON.stringify(criteriaAndWeights, null, 2)}
\`\`\`

${additionalNotes.trim() ? `PEMERIKSAAN KHUSUS / FOKUS REVIEW (arahan auditor untuk fokus pada bagian tertentu atau tindak lanjut review sebelumnya — pastikan setiap poin ini dijawab secara tegas di ringkasan eksekutif, rincian kriteria, atau langkah remediasi):\n${additionalNotes.trim()}\n` : ''}
${reportText.trim() ? `ISI TEKS LAPORAN:\n${reportText.trim()}\n` : '(Isi laporan dilampirkan sebagai dokumen PDF/gambar — verifikasi teks, tabel, nomor dokumen, tanda tangan pengesahan, tanggal, dan kualitas visual secara ketat tanpa mengasumsikan bukti yang tidak terlihat.)'}

Hasilkan JSON audit yang patuh penuh pada skema: tentukan \`scaleWeight\` (0–${scaleMax}), \`estimatedScore\` (= scaleWeight / ${scaleMax} × ${maxScore}), status setiap butir kriteria (\`terpenuhi\`, \`sebagian\`, \`belum\`, atau \`missing_evidence\`), daftar \`criticalDeficiencies\` jika ada, evaluasi 4 aspek kualitas, kekuatan berbasis bukti (termasuk inovasi di aspek **Aman**, **Andal**, dan **Ramah Lingkungan** dibanding pembangkit pada umumnya bila memang terbukti dalam dokumen), serta langkah remediasi lengkap (\`artifactNeeded\`, \`ownerRole\`, \`acceptanceCriteria\`).`;

  const inputBlocks: Array<
    | { type: 'text'; text: string }
    | { type: 'document'; mime_type: string; data: string }
    | { type: 'image'; mime_type: string; data: string }
  > = [];

  if (attachment) {
    if (attachment.mimeType === 'application/pdf') {
      inputBlocks.push({
        type: 'document',
        mime_type: attachment.mimeType,
        data: attachment.dataBase64,
      });
    } else {
      inputBlocks.push({
        type: 'image',
        mime_type: attachment.mimeType,
        data: attachment.dataBase64,
      });
    }
  }
  inputBlocks.push({ type: 'text', text: promptText });

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: inputBlocks,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: REVIEW_RESPONSE_SCHEMA,
      },
    });

    const rawOutput = interaction.output_text?.trim();
    if (!rawOutput) {
      res.status(502).json({
        error: 'Layanan analisis tidak mengembalikan hasil. Silakan coba kembali.',
      });
      return;
    }

    const result = JSON.parse(rawOutput);

    const criteriaBreakdown = Array.isArray(result.criteriaBreakdown)
      ? result.criteriaBreakdown.slice(0, 30).map((item: Record<string, unknown>) => {
          const rawStatus = String(item.status ?? '').toLowerCase();
          const status =
            rawStatus === 'terpenuhi' ||
            rawStatus === 'sebagian' ||
            rawStatus === 'belum' ||
            rawStatus === 'missing_evidence'
              ? rawStatus
              : 'sebagian';
          return {
            criterion: String(item.criterion ?? '').slice(0, 400),
            status,
            evidence: String(item.evidence ?? '').slice(0, 600),
            note: String(item.note ?? '').slice(0, 600),
          };
        })
      : [];

    const criticalDeficiencies = Array.isArray(result.criticalDeficiencies)
      ? result.criticalDeficiencies
          .slice(0, 15)
          .map((item: Record<string, unknown>) => ({
            severity:
              item.severity === 'STATUTORY_RED_FLAG'
                ? 'STATUTORY_RED_FLAG'
                : 'CRITICAL_DEFICIENCY',
            title: String(item.title ?? '').slice(0, 200),
            detail: String(item.detail ?? '').slice(0, 600),
            tierImpact: String(item.tierImpact ?? '').slice(0, 300),
          }))
          .filter((d: { title: string; detail: string }) => d.title.length > 0 || d.detail.length > 0)
      : [];

    const allMissingEvidence =
      criteriaBreakdown.length > 0 &&
      criteriaBreakdown.every((c: { status: string }) => c.status === 'missing_evidence');

    const rawScaleWeight = Number(result.scaleWeight);
    let scaleWeight = Number.isFinite(rawScaleWeight)
      ? Math.max(0, Math.min(scaleMax, roundScore(rawScaleWeight)))
      : Math.max(
          0,
          Math.min(
            scaleMax,
            roundScore((Number(result.estimatedScore ?? 0) / maxScore) * scaleMax)
          )
        );
    if (allMissingEvidence) {
      scaleWeight = Math.min(scaleWeight, fallbackLowestWeight);
    }

    const estimatedScore = Math.max(
      0,
      Math.min(maxScore, roundScore((scaleWeight / scaleMax) * maxScore))
    );
    const percentage = Math.round((estimatedScore / maxScore) * 1000) / 10;

    const tierCapped = criticalDeficiencies.length > 0 && percentage >= 60;
    const rawComplianceLabel = getComplianceLabel(percentage);
    const complianceLabel = tierCapped ? 'Perlu Perbaikan' : rawComplianceLabel;

    const sanitizeAspect = (aspect: unknown) => {
      const a = (aspect ?? {}) as { rating?: string; note?: string };
      const validRatings = ['Baik', 'Cukup', 'Perlu Ditingkatkan'];
      return {
        rating: validRatings.includes(a.rating ?? '') ? a.rating! : 'Cukup',
        note: String(a.note ?? '').slice(0, 600),
      };
    };

    const strengths = Array.isArray(result.strengths)
      ? result.strengths.slice(0, 20).map((s: unknown) => String(s ?? '').slice(0, 500)).filter(Boolean)
      : [];

    const improvements = Array.isArray(result.improvements)
      ? result.improvements.slice(0, 20).map((item: Record<string, unknown>) => ({
          priority:
            item.priority === 'Tinggi' || item.priority === 'Sedang' || item.priority === 'Rendah'
              ? item.priority
              : 'Sedang',
          issue: String(item.issue ?? '').slice(0, 500),
          suggestion: String(item.suggestion ?? '').slice(0, 800),
          artifactNeeded: item.artifactNeeded ? String(item.artifactNeeded).slice(0, 300) : '',
          ownerRole: item.ownerRole ? String(item.ownerRole).slice(0, 160) : '',
          acceptanceCriteria: item.acceptanceCriteria ? String(item.acceptanceCriteria).slice(0, 400) : '',
        }))
      : [];

    res.json({
      estimatedScore,
      scaleWeight,
      scaleMax,
      percentage,
      complianceLabel,
      tierCapped,
      executiveSummary: String(result.executiveSummary ?? '').slice(0, 2000),
      criteriaBreakdown,
      criticalDeficiencies,
      qualityAspects: {
        formatting: sanitizeAspect(result.qualityAspects?.formatting),
        readability: sanitizeAspect(result.qualityAspects?.readability),
        completeness: sanitizeAspect(result.qualityAspects?.completeness),
        evidenceStrength: sanitizeAspect(result.qualityAspects?.evidenceStrength),
      },
      strengths,
      improvements,
      recommendedRevision: '',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Review API Error:', message);
    if (message.includes('429') || message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'Kuota API Gemini sedang penuh atau terlampaui. Silakan coba lagi beberapa saat atau periksa panel Settings > Secrets.',
      });
      return;
    }
    if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') || message.includes('403')) {
      res.status(500).json({
        error: 'Kunci API Gemini tidak valid atau belum memiliki akses. Periksa pengaturan di panel Settings > Secrets.',
      });
      return;
    }
    res.status(502).json({
      error: `Gagal menganalisis laporan: ${message}`,
    });
  }
});

async function startServer() {
  const distPath = path.resolve(__dirname, 'dist');
  const isProduction = process.env.NODE_ENV === 'production' && fs.existsSync(distPath);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`E-Review SMK2 IPP Kalteng-1 running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
