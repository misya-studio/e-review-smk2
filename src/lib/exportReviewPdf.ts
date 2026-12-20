import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatScoreValue } from '../data/elements.ts';
import type { CriterionStatus, QualityRating, ReviewAnalysisResult } from '../types/smk2.ts';
import { ESDM_LOGO_SRC, SKS_LOGO_SRC } from '../components/BrandLogos.tsx';
import { splitAspectPoints } from './formatAspectPoints.ts';

interface ExportPdfParams {
  elementCode: string;
  elementTitle: string;
  groupLabel: string;
  maxScore: number;
  result: ReviewAnalysisResult;
  reviewedAtLabel?: string;
  attachmentName?: string;
}

interface LoadedLogo {
  dataUrl: string;
  format: 'PNG' | 'JPEG';
  width: number;
  height: number;
}

async function loadImageAsset(src: string, format: 'PNG' | 'JPEG'): Promise<LoadedLogo | null> {
  try {
    const response = await fetch(src);
    if (!response.ok) return null;
    const blob = await response.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(new Error('Failed to read logo'));
      reader.readAsDataURL(blob);
    });
    if (!dataUrl) return null;

    const dims = await new Promise<{ width: number; height: number }>((resolve) => {
      const img = new Image();
      img.onload = () =>
        resolve({ width: img.naturalWidth || 1, height: img.naturalHeight || 1 });
      img.onerror = () => resolve({ width: 1, height: 1 });
      img.src = dataUrl;
    });

    return { dataUrl, format, width: dims.width, height: dims.height };
  } catch {
    return null;
  }
}

function statusLabel(status: CriterionStatus): string {
  if (status === 'terpenuhi') return 'Terpenuhi';
  if (status === 'sebagian') return 'Sebagian';
  if (status === 'missing_evidence') return 'MISSING_EVIDENCE';
  return 'Belum';
}

function statusColor(status: CriterionStatus): [number, number, number] {
  if (status === 'terpenuhi') return [4, 120, 87]; // emerald-700
  if (status === 'sebagian') return [180, 83, 9]; // amber-700
  return [190, 18, 60]; // rose-700
}

function ratingColor(rating: QualityRating): [number, number, number] {
  if (rating === 'Baik') return [4, 120, 87];
  if (rating === 'Cukup') return [180, 83, 9];
  return [190, 18, 60];
}

function getLastTableY(doc: jsPDF, fallbackY: number): number {
  const maybe = doc as jsPDF & { lastAutoTable?: { finalY?: number } };
  return typeof maybe.lastAutoTable?.finalY === 'number' ? maybe.lastAutoTable.finalY : fallbackY;
}

function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  const pageHeight = doc.internal.pageSize.getHeight();
  if (y + needed > pageHeight - 18) {
    doc.addPage();
    return 18;
  }
  return y;
}

export async function exportReviewToPdf({
  elementCode,
  elementTitle,
  groupLabel,
  maxScore,
  result,
  reviewedAtLabel,
  attachmentName,
}: ExportPdfParams): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const pct = Math.max(0, Math.min(100, result.percentage));
  const accentColor: [number, number, number] = result.tierCapped
    ? [190, 18, 60]
    : pct >= 75
    ? [4, 120, 87]
    : pct >= 60
    ? [180, 83, 9]
    : [190, 18, 60];

  // Top color accent strip
  doc.setFillColor(...accentColor);
  doc.rect(0, 0, pageWidth, 2.5, 'F');

  let y = 10;

  // Institutional logos header (unedited aspect ratio)
  const [sksLogo, esdmLogo] = await Promise.all([
    loadImageAsset(SKS_LOGO_SRC, 'PNG'),
    loadImageAsset(ESDM_LOGO_SRC, 'JPEG'),
  ]);

  let logoX = margin;
  const targetH = 11.5;
  if (sksLogo) {
    const w = Math.min(44, (sksLogo.width / sksLogo.height) * targetH);
    doc.addImage(sksLogo.dataUrl, sksLogo.format, logoX, y, w, targetH, undefined, 'FAST');
    logoX += w + 4;
  }
  if (sksLogo && esdmLogo) {
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.line(logoX, y + 1, logoX, y + targetH - 1);
    logoX += 4;
  }
  if (esdmLogo) {
    const h = 10;
    const w = Math.min(44, (esdmLogo.width / esdmLogo.height) * h);
    doc.addImage(esdmLogo.dataUrl, esdmLogo.format, logoX, y + 0.75, w, h, undefined, 'FAST');
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('E-Review SMK2 IPP Kalteng-1', pageWidth - margin, y + 4, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Laporan Hasil Evaluasi Audit SMK2', pageWidth - margin, y + 8.5, { align: 'right' });

  y += targetH + 4;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.35);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  // Title + Score Summary Block
  const scoreBoxW = 46;
  const titleMaxW = contentWidth - scoreBoxW - 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(185, 28, 28);
  doc.text(`ELEMEN ${elementCode}  ·  ${groupLabel.toUpperCase()}`, margin, y);

  doc.setFontSize(13.5);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(elementTitle, titleMaxW);
  doc.text(titleLines, margin, y + 6);

  const metaParts: string[] = [];
  if (reviewedAtLabel) metaParts.push(`Tanggal: ${reviewedAtLabel}`);
  if (attachmentName) metaParts.push(`Dokumen: ${attachmentName}`);
  let leftBottomY = y + 6 + titleLines.length * 5.4;
  if (metaParts.length > 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(100, 116, 139);
    const metaLines = doc.splitTextToSize(metaParts.join('  |  '), titleMaxW);
    doc.text(metaLines, margin, leftBottomY + 1);
    leftBottomY += metaLines.length * 3.8 + 2;
  }

  // Score Box (Right)
  const scoreBoxX = pageWidth - margin - scoreBoxW;
  const scoreBoxH = Math.max(25, leftBottomY - y + 1);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(scoreBoxX, y - 2, scoreBoxW, scoreBoxH, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(`NILAI ELEMEN ${elementCode}`, scoreBoxX + scoreBoxW / 2, y + 3, { align: 'center' });

  doc.setFontSize(18);
  doc.setTextColor(...accentColor);
  const scoreText = `${formatScoreValue(result.estimatedScore)} / ${formatScoreValue(maxScore)}`;
  doc.text(scoreText, scoreBoxX + scoreBoxW / 2, y + 11.5, { align: 'center' });

  let boxLineY = y + 15.5;
  if (typeof result.scaleWeight === 'number' && typeof result.scaleMax === 'number') {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Bobot skala ${formatScoreValue(result.scaleWeight)} / ${formatScoreValue(result.scaleMax)}`,
      scoreBoxX + scoreBoxW / 2,
      boxLineY,
      { align: 'center' }
    );
    boxLineY += 3.8;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...accentColor);
  doc.text(`${pct}% · ${result.complianceLabel}`, scoreBoxX + scoreBoxW / 2, boxLineY, {
    align: 'center',
  });

  if (result.tierCapped) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(190, 18, 60);
    doc.text('Predikat dibatasi temuan kritis', scoreBoxX + scoreBoxW / 2, boxLineY + 3.4, {
      align: 'center',
    });
  }

  y = Math.max(leftBottomY, y + scoreBoxH - 2) + 5;

  // Executive Summary Box
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const summaryLines = doc.splitTextToSize(result.executiveSummary || '—', contentWidth - 8);
  const summaryH = summaryLines.length * 4.5 + 8;
  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y, contentWidth, summaryH, 'F');
  doc.setFillColor(148, 163, 184);
  doc.rect(margin, y, 1.2, summaryH, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text('RINGKASAN EKSEKUTIF', margin + 4.5, y + 4.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(30, 41, 59);
  doc.text(summaryLines, margin + 4.5, y + 9);
  y += summaryH + 6;

  // 1. Criteria Breakdown
  if (result.criteriaBreakdown.length > 0) {
    y = ensureSpace(doc, y, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('1. Kesesuaian Terhadap Kriteria', margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [['No', 'Butir Kriteria', 'Status', 'Bukti di Laporan', 'Catatan Auditor']],
      body: result.criteriaBreakdown.map((row, idx) => [
        String(idx + 1),
        row.criterion,
        statusLabel(row.status),
        row.evidence || 'Tidak ditemukan bukti terverifikasi.',
        row.note || '—',
      ]),
      styles: {
        font: 'helvetica',
        fontSize: 7.8,
        cellPadding: 2.8,
        textColor: [51, 65, 85],
        lineColor: [226, 232, 240],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 9, halign: 'center' },
        1: { cellWidth: 42, fontStyle: 'bold', textColor: [15, 23, 42] },
        2: { cellWidth: 28, fontStyle: 'bold' },
        3: { cellWidth: 49 },
        4: { cellWidth: contentWidth - 128 },
      },
      didParseCell(data) {
        if (data.section === 'body' && data.column.index === 2) {
          const st = result.criteriaBreakdown[data.row.index]?.status;
          if (st) data.cell.styles.textColor = statusColor(st);
        }
      },
    });
    y = getLastTableY(doc, y) + 7;
  }

  // 2. Critical Deficiencies
  const criticalList = result.criticalDeficiencies ?? [];
  y = ensureSpace(doc, y, criticalList.length > 0 ? 24 : 16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  if (criticalList.length > 0) {
    doc.setTextColor(159, 18, 57);
    doc.text(`2. Temuan Kritis & Pembatas Predikat (${criticalList.length})`, margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [['Severity', 'Temuan Kritis & Pembatas Predikat', 'Dampak Predikat']],
      body: criticalList.map((d) => [
        d.severity,
        `${d.title}\n${d.detail}`,
        d.tierImpact || '—',
      ]),
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 3,
        textColor: [30, 41, 59],
        lineColor: [254, 205, 211],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [190, 18, 60],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8,
      },
      bodyStyles: {
        fillColor: [255, 241, 242],
      },
      columnStyles: {
        0: { cellWidth: 38, fontStyle: 'bold', textColor: [159, 18, 57] },
        1: { cellWidth: contentWidth - 82 },
        2: { cellWidth: 44, textColor: [159, 18, 57] },
      },
    });
    y = getLastTableY(doc, y) + 7;
  } else {
    doc.setTextColor(15, 23, 42);
    doc.text('2. Temuan Kritis & Pembatas Predikat (0)', margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Tidak ada temuan kritis atau pembatas predikat yang teridentifikasi.', margin, y);
    y += 7;
  }

  // 3. Strengths
  if (result.strengths.length > 0) {
    y = ensureSpace(doc, y, 22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('3. Kekuatan Laporan', margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      body: result.strengths.map((s, idx) => [`${idx + 1}.`, s]),
      theme: 'plain',
      styles: {
        font: 'helvetica',
        fontSize: 8.3,
        cellPadding: 2,
        textColor: [51, 65, 85],
      },
      columnStyles: {
        0: { cellWidth: 8, fontStyle: 'bold', textColor: [4, 120, 87] },
        1: { cellWidth: contentWidth - 8 },
      },
    });
    y = getLastTableY(doc, y) + 7;
  }

  // 4. Quality Aspects
  y = ensureSpace(doc, y, 28);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('4. Aspek Kualitas Dokumen', margin, y);
  y += 3;

  const aspects = [
    { label: 'Kerapian Format', data: result.qualityAspects.formatting },
    { label: 'Kejelasan Baca', data: result.qualityAspects.readability },
    { label: 'Kelengkapan Isi', data: result.qualityAspects.completeness },
    { label: 'Kekuatan Bukti', data: result.qualityAspects.evidenceStrength },
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Aspek', 'Penilaian', 'Catatan Auditor']],
    body: aspects.map((a) => {
      const points = splitAspectPoints(a.data.note);
      const formattedNote =
        points.length === 0
          ? '—'
          : points.length === 1
            ? points[0]
            : points.map((p) => `• ${p}`).join('\n');
      return [a.label, a.data.rating, formattedNote];
    }),
    styles: {
      font: 'helvetica',
      fontSize: 8.2,
      cellPadding: 3,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [51, 65, 85],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { cellWidth: 38, fontStyle: 'bold', textColor: [15, 23, 42] },
      1: { cellWidth: 32, fontStyle: 'bold' },
      2: { cellWidth: contentWidth - 70 },
    },
    didParseCell(data) {
      if (data.section === 'body' && data.column.index === 1) {
        const rating = aspects[data.row.index]?.data.rating;
        if (rating) data.cell.styles.textColor = ratingColor(rating);
      }
    },
  });
  y = getLastTableY(doc, y) + 7;

  // 5. Remediation Steps
  if (result.improvements.length > 0) {
    y = ensureSpace(doc, y, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('5. Langkah Remediasi & Tindak Lanjut', margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [['No', 'Prioritas', 'Temuan & Saran Perbaikan', 'Artefak, PIC & Kriteria']],
      body: result.improvements.map((imp, idx) => {
        const metaLines: string[] = [];
        if (imp.artifactNeeded) metaLines.push(`Artefak: ${imp.artifactNeeded}`);
        if (imp.ownerRole) metaLines.push(`PIC: ${imp.ownerRole}`);
        if (imp.acceptanceCriteria) metaLines.push(`Kriteria: ${imp.acceptanceCriteria}`);
        return [
          String(idx + 1).padStart(2, '0'),
          imp.priority,
          `${imp.issue}\n${imp.suggestion}`,
          metaLines.length > 0 ? metaLines.join('\n') : '—',
        ];
      }),
      styles: {
        font: 'helvetica',
        fontSize: 7.8,
        cellPadding: 2.8,
        textColor: [51, 65, 85],
        lineColor: [226, 232, 240],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [185, 28, 28],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: {
        0: { cellWidth: 9, halign: 'center', fontStyle: 'bold' },
        1: { cellWidth: 19, fontStyle: 'bold' },
        2: { cellWidth: 82 },
        3: { cellWidth: contentWidth - 110 },
      },
      didParseCell(data) {
        if (data.section === 'body' && data.column.index === 1) {
          const prio = result.improvements[data.row.index]?.priority;
          if (prio === 'Tinggi') data.cell.styles.textColor = [190, 18, 60];
          else if (prio === 'Sedang') data.cell.styles.textColor = [180, 83, 9];
          else data.cell.styles.textColor = [71, 85, 105];
        }
      },
    });
  }

  // Footers on every page
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'E-Review SMK2 IPP Kalteng-1 · PT. SKS Listrik Kalimantan (IPP3 Kalteng-1 2x100MW)',
      margin,
      pageHeight - 6.8
    );
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - margin, pageHeight - 6.8, {
      align: 'right',
    });
  }

  const safeCode = elementCode.replace(/[^a-zA-Z0-9.-]/g, '_');
  doc.save(`E-Review-SMK2-${safeCode}.pdf`);
}
