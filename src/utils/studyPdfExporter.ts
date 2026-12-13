import { jsPDF } from 'jspdf';
import { CORE_SUBJECT_META } from '../data/papers';
import { CoreSubjectId, QuickCapsule, StudyChapter } from '../types';

export type PdfContentMode = 'notes' | 'capsules' | 'combined';
export type PdfPrintStyle = 'monochrome' | 'editorial';

export interface StudyPdfExportOptions {
  contentMode: PdfContentMode;
  subjectScope: 'all' | CoreSubjectId;
  singleChapterId?: string | null;
  printStyle: PdfPrintStyle;
  includeToc: boolean;
  includeFlowcharts: boolean;
  includeKeywords: boolean;
  includeRecallPrompts: boolean;
  pageBreakPerChapter: boolean;
}

export interface StudyPdfExportPayload {
  chapters: StudyChapter[];
  capsules: QuickCapsule[];
  options: StudyPdfExportOptions;
}

interface Palette {
  ink: [number, number, number];
  muted: [number, number, number];
  accent: [number, number, number];
  border: [number, number, number];
  subtleBg: [number, number, number];
  mnemonicBg: [number, number, number];
  mnemonicAccent: [number, number, number];
  conclusionBg: [number, number, number];
  conclusionAccent: [number, number, number];
  white: [number, number, number];
}

const MONOCHROME_PALETTE: Palette = {
  ink: [15, 15, 15],
  muted: [75, 75, 75],
  accent: [0, 0, 0],
  border: [60, 60, 60],
  subtleBg: [255, 255, 255],
  mnemonicBg: [250, 250, 250],
  mnemonicAccent: [0, 0, 0],
  conclusionBg: [255, 255, 255],
  conclusionAccent: [0, 0, 0],
  white: [255, 255, 255],
};

const EDITORIAL_PALETTE: Palette = {
  ink: [15, 23, 42],
  muted: [71, 85, 105],
  accent: [29, 78, 216],
  border: [203, 213, 225],
  subtleBg: [248, 250, 252],
  mnemonicBg: [255, 251, 235],
  mnemonicAccent: [146, 64, 14],
  conclusionBg: [236, 253, 245],
  conclusionAccent: [6, 95, 70],
  white: [255, 255, 255],
};

/**
 * Normalizes Unicode box-drawing, arrow, dash, and superscript glyphs so standard
 * PDF Type1 fonts (Helvetica, Times, Courier) render cleanly without garbled symbols.
 */
export function sanitizePdfText(input: string): string {
  return input
    .replace(/\u2014/g, ' - ') // em dash
    .replace(/\u2013/g, '-') // en dash
    .replace(/\u2212/g, '-') // minus sign
    .replace(/[\u2018\u2019]/g, "'") // curly single quotes
    .replace(/[\u201C\u201D]/g, '"') // curly double quotes
    .replace(/\u2192/g, '->') // right arrow
    .replace(/\u2194/g, '<->') // left-right arrow
    .replace(/\u25BA/g, '>') // black right pointer
    .replace(/\u251C/g, '|') // box tee
    .replace(/\u2514/g, '+') // box corner
    .replace(/\u2500/g, '-') // box horizontal
    .replace(/\u2502/g, '|') // box vertical
    .replace(/\u207F/g, '^n') // superscript n
    .replace(/\u2075/g, '^5') // superscript 5
    .replace(/\u2022/g, '*'); // bullet
}

function getSubjectMeta(id: CoreSubjectId) {
  return CORE_SUBJECT_META.find((s) => s.id === id) ?? CORE_SUBJECT_META[0];
}

export function buildPdfFilename(payload: StudyPdfExportPayload): string {
  const { options, chapters } = payload;
  const scopeSlug =
    options.singleChapterId && chapters.length === 1
      ? `${getSubjectMeta(chapters[0].subjectId).shortName}_Ch${chapters[0].chapterNumber}`
      : options.subjectScope === 'all'
        ? 'All_5_Subjects'
        : getSubjectMeta(options.subjectScope).name;

  const modeSlug =
    options.contentMode === 'notes'
      ? 'Topper_Study_Notes'
      : options.contentMode === 'capsules'
        ? 'Quick_Capsules'
        : 'Study_Notes_and_Capsules';

  const clean = `CBSE_Class12_${scopeSlug}_${modeSlug}_2027`
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

  return `${clean}.pdf`;
}

export function estimatePdfPageCount(payload: StudyPdfExportPayload): number {
  const { chapters, capsules, options } = payload;
  let pages = 0;
  if (options.includeToc && chapters.length + capsules.length > 1) {
    pages += 1;
  }
  if (options.contentMode !== 'capsules') {
    pages += Math.max(0, Math.ceil(chapters.length * (options.pageBreakPerChapter ? 1.5 : 1.25)));
  }
  if (options.contentMode !== 'notes') {
    pages += Math.max(0, Math.ceil(capsules.length / 2.2));
  }
  return Math.max(1, pages);
}

/**
 * Generates a crisp, vector-text A4 PDF document for Topper-Format Study Notes
 * and Quick Capsules optimized for offline printing.
 */
export function buildStudyPdfDocument(payload: StudyPdfExportPayload): jsPDF {
  const { chapters, capsules, options } = payload;
  const palette =
    options.printStyle === 'monochrome' ? MONOCHROME_PALETTE : EDITORIAL_PALETTE;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const marginX = 16;
  const marginTop = 18;
  const marginBottom = 18;
  const contentWidth = pageWidth - marginX * 2; // 178mm
  const bottomLimit = pageHeight - marginBottom;

  let y = marginTop;

  const addNewPage = () => {
    doc.addPage();
    y = marginTop + 5; // reserve subtle breathing space below running header
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      addNewPage();
    }
  };

  const drawHorizontalRule = (
    yPos: number,
    widthPt = 0.35,
    color: [number, number, number] = palette.border
  ) => {
    doc.setDrawColor(...color);
    doc.setLineWidth(widthPt);
    doc.line(marginX, yPos, pageWidth - marginX, yPos);
  };

  const scopeTitle =
    options.singleChapterId && chapters.length === 1
      ? `${getSubjectMeta(chapters[0].subjectId).name} (${getSubjectMeta(chapters[0].subjectId).code}) - Chapter ${chapters[0].chapterNumber}`
      : options.subjectScope === 'all'
        ? 'All 5 Core Arts Subjects (PE · Geo · Eng Elec · Pol Sci · History)'
        : `${getSubjectMeta(options.subjectScope).name} (Subject Code: ${getSubjectMeta(options.subjectScope).code})`;

  const docMainTitle =
    options.contentMode === 'notes'
      ? 'CBSE Class 12 Topper-Format Study Notes'
      : options.contentMode === 'capsules'
        ? 'CBSE Class 12 Quick Capsule Revision Sheets'
        : 'CBSE Class 12 Topper Notes & Quick Capsules Booklet';

  const exportDateStr = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  // =========================================================
  // 1. COVER / DOCUMENT HEADER BLOCK (Page 1)
  // =========================================================
  doc.setDrawColor(...palette.accent);
  doc.setLineWidth(0.9);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...palette.accent);
  doc.text('CBSE BOARD EXAM 2027  |  NCERT 2026-27 SYLLABUS  |  OFFLINE PRINT EDITION', marginX, y);
  y += 7;

  doc.setFont('times', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(...palette.ink);
  const titleLines = doc.splitTextToSize(sanitizePdfText(docMainTitle), contentWidth);
  doc.text(titleLines, marginX, y);
  y += titleLines.length * 7.5 + 1;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...palette.muted);
  const scopeLines = doc.splitTextToSize(sanitizePdfText(scopeTitle), contentWidth);
  doc.text(scopeLines, marginX, y);
  y += scopeLines.length * 4.8 + 2.5;

  // Compact metadata strip
  const metaParts: string[] = [];
  if (options.contentMode !== 'capsules') {
    metaParts.push(`${chapters.length} Study Chapter${chapters.length === 1 ? '' : 's'}`);
  }
  if (options.contentMode !== 'notes') {
    metaParts.push(`${capsules.length} Quick Capsule${capsules.length === 1 ? '' : 's'}`);
  }
  metaParts.push(
    options.printStyle === 'monochrome' ? 'Ink-Saving B&W' : 'Editorial Color'
  );
  metaParts.push(`Prepared ${exportDateStr}`);

  doc.setFont('courier', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...palette.muted);
  doc.text(sanitizePdfText(metaParts.join('  ·  ')), marginX, y);
  y += 4;

  drawHorizontalRule(y, 0.5, palette.ink);
  y += 7;

  // =========================================================
  // 2. TABLE OF CONTENTS (Optional when > 1 item)
  // =========================================================
  const totalItems =
    (options.contentMode !== 'capsules' ? chapters.length : 0) +
    (options.contentMode !== 'notes' ? capsules.length : 0);

  if (options.includeToc && totalItems > 1) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...palette.ink);
    doc.text('Contents Overview', marginX, y);
    y += 5;

    if (options.contentMode !== 'capsules' && chapters.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...palette.accent);
      doc.text(`PART I — TOPPER-FORMAT STUDY NOTES (${chapters.length})`, marginX, y);
      y += 4.2;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(...palette.ink);
      chapters.forEach((ch, idx) => {
        ensureSpace(5);
        const subj = getSubjectMeta(ch.subjectId);
        const entry = sanitizePdfText(
          `${idx + 1}. [${subj.shortName} ${subj.code}] Ch. ${ch.chapterNumber}: ${ch.title}`
        );
        const weight = sanitizePdfText(ch.weightage);
        const trimmed = doc.splitTextToSize(entry, contentWidth - 28)[0];
        doc.text(trimmed, marginX + 2, y);
        doc.setFont('courier', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(...palette.muted);
        doc.text(weight, pageWidth - marginX, y, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(...palette.ink);
        y += 4.4;
      });
      y += 2.5;
    }

    if (options.contentMode !== 'notes' && capsules.length > 0) {
      ensureSpace(10);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...palette.accent);
      doc.text(`PART II — QUICK REVISION CAPSULES (${capsules.length})`, marginX, y);
      y += 4.2;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(...palette.ink);
      capsules.forEach((cap, idx) => {
        ensureSpace(5);
        const subj = getSubjectMeta(cap.subjectId);
        const entry = sanitizePdfText(
          `${idx + 1}. [${subj.shortName} ${subj.code}] ${cap.title}`
        );
        const mnemonic = sanitizePdfText(cap.mnemonic.acronym);
        const trimmed = doc.splitTextToSize(entry, contentWidth - 36)[0];
        doc.text(trimmed, marginX + 2, y);
        doc.setFont('courier', 'bold');
        doc.setFontSize(7.8);
        doc.setTextColor(...palette.muted);
        doc.text(mnemonic, pageWidth - marginX, y, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(...palette.ink);
        y += 4.4;
      });
    }

    y += 3;
    drawHorizontalRule(y, 0.35, palette.border);
    y += 7;
  }

  // =========================================================
  // 3. PART I: TOPPER-FORMAT STUDY NOTES
  // =========================================================
  if (options.contentMode !== 'capsules' && chapters.length > 0) {
    chapters.forEach((ch, chIdx) => {
      if (chIdx > 0) {
        if (options.pageBreakPerChapter) {
          addNewPage();
        } else {
          ensureSpace(34);
          y += 3;
          drawHorizontalRule(y, 0.5, palette.border);
          y += 7;
        }
      } else if (options.includeToc && options.pageBreakPerChapter && totalItems > 1) {
        addNewPage();
      }

      const subj = getSubjectMeta(ch.subjectId);

      // Chapter Header
      ensureSpace(26);
      doc.setFont('courier', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(...palette.accent);
      doc.text(
        sanitizePdfText(
          `${subj.name.toUpperCase()} (${subj.code})  ·  ${ch.unit}  ·  ${ch.weightage}`
        ),
        marginX,
        y
      );
      y += 5.5;

      doc.setFont('times', 'bold');
      doc.setFontSize(15.5);
      doc.setTextColor(...palette.ink);
      const chTitleLines = doc.splitTextToSize(
        sanitizePdfText(`Chapter ${ch.chapterNumber}: ${ch.title}`),
        contentWidth
      );
      doc.text(chTitleLines, marginX, y);
      y += chTitleLines.length * 6.2 + 1.5;

      drawHorizontalRule(y, 0.45, palette.ink);
      y += 6;

      // A. Introduction
      ensureSpace(16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(...palette.accent);
      doc.text('INTRODUCTION', marginX, y);
      y += 4.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(...palette.ink);
      const introLines = doc.splitTextToSize(sanitizePdfText(ch.introduction), contentWidth);
      introLines.forEach((line: string) => {
        ensureSpace(4.8);
        doc.text(line, marginX, y);
        y += 4.6;
      });
      y += 3.5;

      // B. Flowchart & Mind Map Overview
      if (options.includeFlowcharts && ch.flowchart.trim()) {
        const flowLines = sanitizePdfText(ch.flowchart)
          .split('\n')
          .flatMap((raw) => doc.splitTextToSize(raw || ' ', contentWidth - 8));
        const boxHeight = flowLines.length * 3.9 + 7;

        // If box fits on a single page, keep it unbroken
        if (boxHeight < bottomLimit - marginTop - 10) {
          ensureSpace(boxHeight + 8);
        } else {
          ensureSpace(24);
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(...palette.accent);
        doc.text('CHAPTER FLOWCHART & MIND MAP OVERVIEW', marginX, y);
        y += 3.5;

        if (boxHeight < bottomLimit - y) {
          doc.setFillColor(...palette.subtleBg);
          doc.setDrawColor(...palette.border);
          doc.setLineWidth(0.35);
          doc.roundedRect(marginX, y, contentWidth, boxHeight, 1.5, 1.5, 'FD');

          doc.setFont('courier', 'normal');
          doc.setFontSize(7.6);
          doc.setTextColor(...palette.ink);
          let fy = y + 4.8;
          flowLines.forEach((fl: string) => {
            doc.text(fl, marginX + 4, fy);
            fy += 3.9;
          });
          y += boxHeight + 5;
        } else {
          // Multi-page fallback for very tall flowcharts
          doc.setFont('courier', 'normal');
          doc.setFontSize(7.6);
          doc.setTextColor(...palette.ink);
          flowLines.forEach((fl: string) => {
            ensureSpace(4.2);
            doc.text(fl, marginX + 3, y);
            y += 3.9;
          });
          y += 4;
        }
      }

      // C. Roman-Numeral Sub-Headings with Indented Arrow Points
      ch.sections.forEach((sec) => {
        ensureSpace(16);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.8);
        doc.setTextColor(...palette.ink);
        const secHeadLines = doc.splitTextToSize(
          sanitizePdfText(`${sec.roman}. ${sec.heading}`),
          contentWidth
        );
        doc.text(secHeadLines, marginX, y);
        y += secHeadLines.length * 5.2 + 1.5;

        sec.points.forEach((pt) => {
          const leadText = sanitizePdfText(`${pt.lead}: `);
          const detailText = sanitizePdfText(pt.detail);
          const indentX = marginX + 5;
          const ptWidth = contentWidth - 11;

          // Combine lead + detail cleanly with bold lead prefix on first line
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.2);
          const combinedLines = doc.splitTextToSize(`${leadText}${detailText}`, ptWidth);
          ensureSpace(Math.min(combinedLines.length * 4.5 + 2, 22));

          // Arrow marker
          doc.setFont('courier', 'bold');
          doc.setFontSize(9.2);
          doc.setTextColor(...palette.accent);
          doc.text('->', indentX, y);

          // Render first line with bold lead when lead fits on line 1
          const textX = indentX + 5.5;
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9.2);
          const leadW = doc.getTextWidth(leadText);

          if (leadW <= ptWidth - 10) {
            doc.setTextColor(...palette.ink);
            doc.text(leadText, textX, y);
            const firstLineRest = combinedLines[0].slice(leadText.length);
            doc.setFont('helvetica', 'normal');
            doc.text(firstLineRest, textX + leadW, y);
            y += 4.5;

            for (let i = 1; i < combinedLines.length; i++) {
              ensureSpace(4.6);
              doc.text(combinedLines[i], textX, y);
              y += 4.5;
            }
          } else {
            // Very long lead: render lead lines bold, then detail normal
            const leadWrapped = doc.splitTextToSize(leadText.trim(), ptWidth);
            doc.setTextColor(...palette.ink);
            leadWrapped.forEach((lw: string) => {
              ensureSpace(4.6);
              doc.text(lw, textX, y);
              y += 4.4;
            });
            doc.setFont('helvetica', 'normal');
            const detailWrapped = doc.splitTextToSize(detailText, ptWidth);
            detailWrapped.forEach((dw: string) => {
              ensureSpace(4.6);
              doc.text(dw, textX, y);
              y += 4.4;
            });
          }
          y += 1.4;
        });

        y += 2.5;
      });

      // D. Highlighted NCERT Keywords Bank
      if (options.includeKeywords && ch.ncertKeywords.length > 0) {
        const kwText = sanitizePdfText(ch.ncertKeywords.join('  ·  '));
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        const kwLines = doc.splitTextToSize(kwText, contentWidth - 8);
        const kwBoxH = kwLines.length * 4.3 + 9;
        ensureSpace(kwBoxH + 3);

        doc.setFillColor(...palette.subtleBg);
        doc.setDrawColor(...palette.border);
        doc.setLineWidth(0.3);
        doc.roundedRect(marginX, y, contentWidth, kwBoxH, 1.5, 1.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.8);
        doc.setTextColor(...palette.muted);
        doc.text('HIGH-SCORING NCERT KEYWORDS TO UNDERLINE IN EXAM', marginX + 4, y + 4.5);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.6);
        doc.setTextColor(...palette.ink);
        let ky = y + 9;
        kwLines.forEach((kl: string) => {
          doc.text(kl, marginX + 4, ky);
          ky += 4.3;
        });

        y += kwBoxH + 4;
      }

      // E. Exam-Ready Conclusion
      const concLines = doc.splitTextToSize(
        sanitizePdfText(ch.conclusion),
        contentWidth - 8
      );
      const concBoxH = concLines.length * 4.4 + 9.5;
      ensureSpace(concBoxH + 3);

      doc.setFillColor(...palette.conclusionBg);
      doc.setDrawColor(...palette.conclusionAccent);
      doc.setLineWidth(0.35);
      doc.roundedRect(marginX, y, contentWidth, concBoxH, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(...palette.conclusionAccent);
      doc.text('EXAM-READY CONCLUSION & PRESENTATION TIP', marginX + 4, y + 4.6);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.9);
      doc.setTextColor(...palette.ink);
      let cy = y + 9.2;
      concLines.forEach((cl: string) => {
        doc.text(cl, marginX + 4, cy);
        cy += 4.4;
      });
      y += concBoxH + 6;
    });
  }

  // =========================================================
  // 4. PART II: QUICK REVISION CAPSULES
  // =========================================================
  if (options.contentMode !== 'notes' && capsules.length > 0) {
    if (options.contentMode === 'combined' && chapters.length > 0) {
      addNewPage();
    } else if (options.includeToc && totalItems > 1 && y > pageHeight * 0.65) {
      addNewPage();
    }

    // Section Banner
    ensureSpace(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...palette.accent);
    doc.text('HIGH-DENSITY RAPID REVISION', marginX, y);
    y += 5.5;

    doc.setFont('times', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(...palette.ink);
    doc.text(
      `Quick Capsule Sheets (${capsules.length} High-Yield Cards)`,
      marginX,
      y
    );
    y += 3;
    drawHorizontalRule(y, 0.5, palette.ink);
    y += 6.5;

    capsules.forEach((cap, idx) => {
      const subj = getSubjectMeta(cap.subjectId);
      const innerW = contentWidth - 8;

      // Pre-measure lines to determine exact card height so cards never break mid-box
      doc.setFont('times', 'bold');
      doc.setFontSize(11.5);
      const capTitleLines = doc.splitTextToSize(
        sanitizePdfText(`${idx + 1}. ${cap.title}`),
        innerW - 42
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      const summaryLines = doc.splitTextToSize(
        sanitizePdfText(`${cap.summary[0]} ${cap.summary[1]}`),
        innerW
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      const mnemonicText = sanitizePdfText(
        `MNEMONIC (${cap.mnemonic.acronym}): ${cap.mnemonic.expansion}`
      );
      const mnemonicLines = doc.splitTextToSize(mnemonicText, innerW - 6);
      const mnemonicBoxH = mnemonicLines.length * 4 + 4.5;

      const halfColW = (innerW - 6) / 2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      const factWrapped = cap.keyFacts.flatMap((f) =>
        doc.splitTextToSize(sanitizePdfText(`* ${f}`), halfColW)
      );
      const mapWrapped = cap.mapLocations.flatMap((loc) =>
        doc.splitTextToSize(sanitizePdfText(`- ${loc}`), halfColW)
      );
      const colMaxLines = Math.max(factWrapped.length, mapWrapped.length);
      const colsHeight = colMaxLines * 3.8 + 5;

      const recallLines = options.includeRecallPrompts
        ? doc.splitTextToSize(
            sanitizePdfText(`Active Recall Check: ${cap.flashcardPrompt}`),
            innerW
          )
        : [];
      const recallH = options.includeRecallPrompts ? recallLines.length * 3.8 + 3.5 : 0;

      const headerH = Math.max(capTitleLines.length * 4.8, 5.5) + 4;
      const totalCardH =
        headerH +
        summaryLines.length * 4.1 +
        3 +
        mnemonicBoxH +
        4 +
        colsHeight +
        recallH +
        6;

      ensureSpace(totalCardH + 4);

      const cardTop = y;
      doc.setFillColor(...palette.white);
      doc.setDrawColor(...palette.border);
      doc.setLineWidth(0.4);
      doc.roundedRect(marginX, cardTop, contentWidth, totalCardH, 1.5, 1.5, 'FD');

      let cy = cardTop + 5.5;

      // Card Header
      doc.setFont('times', 'bold');
      doc.setFontSize(11.5);
      doc.setTextColor(...palette.ink);
      doc.text(capTitleLines, marginX + 4, cy);

      doc.setFont('courier', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(...palette.accent);
      doc.text(
        sanitizePdfText(`${subj.shortName} (${subj.code}) · ${cap.chapterRef}`),
        pageWidth - marginX - 4,
        cy,
        { align: 'right' }
      );

      cy = cardTop + headerH + 1.5;
      doc.setDrawColor(...palette.border);
      doc.setLineWidth(0.25);
      doc.line(marginX + 4, cy - 2, pageWidth - marginX - 4, cy - 2);

      // 2-Line Concept Summary
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(...palette.ink);
      summaryLines.forEach((sl: string) => {
        doc.text(sl, marginX + 4, cy + 1.5);
        cy += 4.1;
      });
      cy += 2.5;

      // Mnemonic Highlight Box
      doc.setFillColor(...palette.mnemonicBg);
      doc.setDrawColor(...palette.mnemonicAccent);
      doc.setLineWidth(0.3);
      doc.roundedRect(marginX + 4, cy, innerW, mnemonicBoxH, 1, 1, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      doc.setTextColor(...palette.mnemonicAccent);
      let my = cy + 3.8;
      mnemonicLines.forEach((ml: string) => {
        doc.text(ml, marginX + 7, my);
        my += 4;
      });
      cy += mnemonicBoxH + 4;

      // Two-column Key Facts & Map Locations
      const leftColX = marginX + 4;
      const rightColX = marginX + 4 + halfColW + 6;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(...palette.ink);
      doc.text('KEY DATES, ARTICLES & FORMULAS', leftColX, cy);
      doc.text('MUST-KNOW MAP & STRUCTURAL LOCATIONS', rightColX, cy);
      cy += 4;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      doc.setTextColor(...palette.ink);
      factWrapped.forEach((fl: string, i: number) => {
        doc.text(fl, leftColX, cy + i * 3.8);
      });
      mapWrapped.forEach((ml: string, i: number) => {
        doc.text(ml, rightColX, cy + i * 3.8);
      });
      cy += colMaxLines * 3.8 + 1.5;

      // Optional Active-Recall Prompt
      if (options.includeRecallPrompts && recallLines.length > 0) {
        doc.setDrawColor(...palette.border);
        doc.setLineWidth(0.2);
        doc.line(marginX + 4, cy, pageWidth - marginX - 4, cy);
        cy += 3.5;

        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        doc.setTextColor(...palette.muted);
        recallLines.forEach((rl: string) => {
          doc.text(rl, marginX + 4, cy);
          cy += 3.8;
        });
      }

      y = cardTop + totalCardH + 4.5;
    });
  }

  // =========================================================
  // 5. RUNNING HEADERS & PAGE NUMBERS ON EVERY PAGE
  // =========================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    // Running Header on Pages 2+
    if (p > 1) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(...palette.muted);
      doc.text(
        sanitizePdfText('CBSE Class 12 Boards 2027  ·  Offline Study Booklet'),
        marginX,
        11.5
      );
      doc.text(
        sanitizePdfText(
          options.subjectScope === 'all'
            ? 'All 5 Subjects'
            : `${getSubjectMeta(options.subjectScope).shortName} (${getSubjectMeta(options.subjectScope).code})`
        ),
        pageWidth - marginX,
        11.5,
        { align: 'right' }
      );
      drawHorizontalRule(13.5, 0.2, palette.border);
    }

    // Running Footer on All Pages
    drawHorizontalRule(pageHeight - 13, 0.25, palette.border);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.6);
    doc.setTextColor(...palette.muted);
    doc.text(
      'CBSE Class 12 Topper Study Notes & Quick Capsules (2026-27 NCERT Syllabus)',
      marginX,
      pageHeight - 9
    );
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.8);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 9, {
      align: 'right',
    });
  }

  return doc;
}

export function downloadStudyPdf(payload: StudyPdfExportPayload): string {
  const doc = buildStudyPdfDocument(payload);
  const filename = buildPdfFilename(payload);
  doc.save(filename);
  return filename;
}
