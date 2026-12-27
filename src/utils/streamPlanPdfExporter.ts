import { jsPDF } from 'jspdf';
import {
  PHASE_META,
  PreBoardPhase,
  SLOT_CHECKLIST_LABELS,
  StreamDefinition,
} from '../data/multiStreamData';
import {
  computeStreamStats,
  getSlotChecks,
  StreamProgressData,
} from './multiStreamStorage';

function sanitizePdfText(input: string): string {
  return input
    .replace(/[•·]/g, ' - ')
    .replace(/[–—]/g, '-')
    .replace(/→/g, '->')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function exportStreamPlanToPdf(
  stream: StreamDefinition,
  progress: StreamProgressData
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = 14;

  const stats = computeStreamStats(stream.id, progress);

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  // Top Header Banner (Royal Crimson & Burnished Gold)
  doc.setFillColor(43, 6, 11);
  doc.roundedRect(margin, y, contentWidth, 24, 2.5, 2.5, 'F');
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, y, contentWidth, 24, 2.5, 2.5, 'S');

  doc.setTextColor(229, 193, 88);
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.text('VENI - VIDI - VICI', margin + 5, y + 9);

  doc.setTextColor(251, 245, 233);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(
    sanitizePdfText(`CBSE Class 12 ${stream.name} (Dec 26, 2026 - Mar 27, 2027)`),
    margin + 5,
    y + 16
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(213, 191, 168);
  doc.text(
    sanitizePdfText(
      `Completion: ${stats.completedChecks}/${stats.totalChecks} steps (${stats.percent}%) | PYQs Solved: ${stats.totalPyqs}/${stats.totalTargetPyqs}`
    ),
    margin + 5,
    y + 21.5
  );

  y += 29;

  // Balance Rule Box
  doc.setFillColor(250, 247, 242);
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.3);
  const ruleLines = doc.splitTextToSize(sanitizePdfText(stream.balanceRule), contentWidth - 8);
  const ruleBoxHeight = ruleLines.length * 4.5 + 5;
  doc.roundedRect(margin, y, contentWidth, ruleBoxHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(122, 18, 34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(ruleLines, margin + 4, y + 5.2);
  y += ruleBoxHeight + 5;

  // Exam Dates Strip
  doc.setTextColor(31, 8, 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('CBSE Board 2027 Exam Schedule (10:30 AM IST)', margin, y);
  y += 4;

  const colW = contentWidth / stream.exams.length;
  stream.exams.forEach((exam, idx) => {
    const x = margin + idx * colW;
    doc.setFillColor(246, 240, 231);
    doc.setDrawColor(218, 202, 180);
    doc.rect(x, y, colW - 1.2, 14, 'FD');
    doc.setTextColor(122, 18, 34);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(sanitizePdfText(exam.dateLabel), x + 2, y + 5.2);
    doc.setTextColor(31, 8, 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(sanitizePdfText(`${exam.shortSubject} (${exam.code})`), x + 2, y + 10.6);
  });
  y += 19;

  // Subject-wise PYQ Tally
  doc.setTextColor(31, 8, 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Subject-Wise PYQ Tally', margin, y);
  y += 4;

  const pyqColW = contentWidth / stream.subjects.length;
  stream.subjects.forEach((subj, idx) => {
    const x = margin + idx * pyqColW;
    const solved = progress.pyqCounts[subj.id] ?? 0;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(218, 202, 180);
    doc.rect(x, y, pyqColW - 1.2, 12, 'FD');
    doc.setTextColor(92, 59, 64);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(sanitizePdfText(subj.shortName), x + 2, y + 4.8);
    doc.setTextColor(31, 8, 12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`${solved} / ${subj.defaultTargetPyqs}`, x + 2, y + 9.8);
  });
  y += 16;

  // Checklist Key
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.8);
  doc.setTextColor(92, 59, 64);
  doc.text(
    sanitizePdfText(
      `Per-slot checklist: [1] ${SLOT_CHECKLIST_LABELS[0]} | [2] ${SLOT_CHECKLIST_LABELS[1]} | [3] ${SLOT_CHECKLIST_LABELS[2]}`
    ),
    margin,
    y
  );
  y += 6;

  // Phases 1..4
  const phases: PreBoardPhase[] = [1, 2, 3, 4];
  for (const phase of phases) {
    const meta = PHASE_META.find((p) => p.id === phase);
    const phaseDays = stream.days.filter((d) => d.phase === phase);
    if (phaseDays.length === 0) continue;

    ensureSpace(16);
    doc.setFillColor(122, 18, 34);
    doc.rect(margin, y, contentWidth, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(
      sanitizePdfText(`${meta?.fullLabel ?? `Phase ${phase}`} (${meta?.dateRange ?? ''})`),
      margin + 3,
      y + 4.8
    );
    y += 9;

    for (const day of phaseDays) {
      const s1Checks = getSlotChecks(progress, day.dayNumber, 1);
      const s2Checks = getSlotChecks(progress, day.dayNumber, 2);

      const s1Line = sanitizePdfText(
        `Slot 1 [${s1Checks.map((v) => (v ? 'X' : ' ')).join('')}]: ${day.slots[0].subject} - ${day.slots[0].topic}`
      );
      const s2Line = sanitizePdfText(
        `Slot 2 [${s2Checks.map((v) => (v ? 'X' : ' ')).join('')}]: ${day.slots[1].subject} - ${day.slots[1].topic}`
      );

      const s1Wrapped = doc.splitTextToSize(s1Line, contentWidth - 32);
      const s2Wrapped = doc.splitTextToSize(s2Line, contentWidth - 32);
      const rowHeight = Math.max(11, (s1Wrapped.length + s2Wrapped.length) * 3.8 + 4.5);

      ensureSpace(rowHeight + 2);

      doc.setFillColor(day.isExamDay ? 253 : 255, day.isExamDay ? 245 : 255, day.isExamDay ? 232 : 255);
      doc.setDrawColor(229, 216, 197);
      doc.setLineWidth(0.25);
      doc.rect(margin, y, contentWidth, rowHeight, 'FD');

      // Left Date Column
      doc.setTextColor(122, 18, 34);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.text(
        sanitizePdfText(`${day.dateShort} (${day.weekday})`),
        margin + 2.5,
        y + 4.8
      );
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      doc.setTextColor(92, 59, 64);
      doc.text(
        day.isExamDay
          ? sanitizePdfText(`EXAM: ${day.examSubjectToday ?? ''}`)
          : day.isBufferDay
          ? `Day ${day.dayNumber} (Reset)`
          : `Day ${day.dayNumber}`,
        margin + 2.5,
        y + 9
      );

      // Right Slots Column
      doc.setTextColor(31, 8, 12);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(s1Wrapped, margin + 30, y + 4.5);
      doc.text(s2Wrapped, margin + 30, y + 4.5 + s1Wrapped.length * 3.8 + 1.2);

      y += rowHeight + 1.5;
    }

    y += 3;
  }

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 95, 98);
    doc.text(
      `VENI-VIDI-VICI | CBSE Class 12 ${stream.shortName} Board 2027 Plan`,
      margin,
      pageHeight - 8
    );
    doc.text(
      `Page ${p} of ${totalPages}`,
      pageWidth - margin,
      pageHeight - 8,
      { align: 'right' }
    );
  }

  doc.save(`VENI-VIDI-VICI-${stream.id}-Board2027-Plan.pdf`);
}
