import { jsPDF } from 'jspdf';
import { BoardPyqPaper } from '../data/commerceSciencePapers';

function cleanPdf(text: string): string {
  return text
    .replace(/[•·]/g, ' - ')
    .replace(/[–—]/g, '-')
    .replace(/→/g, '->')
    .replace(/₹/g, 'Rs. ')
    .replace(/×/g, 'x')
    .replace(/°/g, ' deg')
    .replace(/π/g, 'pi')
    .replace(/ε/g, 'eps')
    .replace(/λ/g, 'lambda')
    .replace(/μ/g, 'mu')
    .replace(/σ/g, 'sigma')
    .replace(/τ/g, 'tau')
    .replace(/Δ/g, 'Delta ')
    .replace(/θ/g, 'theta')
    .replace(/α/g, 'alpha')
    .replace(/β/g, 'beta')
    .replace(/√/g, 'sqrt')
    .replace(/∝/g, ' proportional to ')
    .replace(/∮/g, 'Integral ')
    .replace(/[‘’′]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

export interface GeneratedBoardPdfOptions {
  paperCodeOrTitle?: string;
  setSeed?: number;
  includeAnswers?: boolean;
  questionLimit?: number;
  dateLabel?: string;
}

export function selectQuestionsForSet(
  paper: BoardPyqPaper,
  setSeed = 1,
  questionLimit = 24
): BoardPyqPaper['questions'] {
  const all = paper.questions;
  if (all.length <= questionLimit || setSeed <= 0) {
    return all;
  }

  // Group by section order to preserve CBSE Section A -> B -> C -> D -> E -> F blueprint
  const sectionOrder: string[] = [];
  const bySection = new Map<string, BoardPyqPaper['questions']>();
  for (const q of all) {
    if (!bySection.has(q.section)) {
      sectionOrder.push(q.section);
      bySection.set(q.section, []);
    }
    bySection.get(q.section)!.push(q);
  }

  const totalCount = all.length;
  const selected: BoardPyqPaper['questions'] = [];
  for (const sec of sectionOrder) {
    const bucket = bySection.get(sec) ?? [];
    const quota = Math.max(1, Math.round((bucket.length / totalCount) * questionLimit));
    const take = Math.min(bucket.length, quota);
    const offset = ((setSeed - 1) * Math.max(1, Math.floor(bucket.length / 3) + 1)) % bucket.length;
    for (let i = 0; i < take; i += 1) {
      selected.push(bucket[(offset + i) % bucket.length]);
    }
  }

  return selected.map((q, idx) => ({
    ...q,
    number: idx + 1,
  }));
}

function buildBoardPyqPdfDocument(
  paper: BoardPyqPaper,
  options: GeneratedBoardPdfOptions
): jsPDF {
  const includeAnswers = Boolean(options.includeAnswers);
  const questions =
    typeof options.setSeed === 'number'
      ? selectQuestionsForSet(paper, options.setSeed, options.questionLimit ?? 24)
      : paper.questions;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 14;
  const maxW = pageW - margin * 2;
  let y = 14;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - 16) {
      doc.addPage();
      y = 16;
    }
  };

  // Header Banner
  doc.setFillColor(43, 6, 11);
  doc.roundedRect(margin, y, maxW, 25, 2.5, 2.5, 'F');
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, y, maxW, 25, 2.5, 2.5, 'S');

  doc.setTextColor(229, 193, 88);
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.text('VENI - VIDI - VICI  |  CBSE CLASS 12 BOARD 2027', margin + 5, y + 8.5);

  const subtitle = options.paperCodeOrTitle
    ? `${paper.name} (${paper.code}) - ${options.paperCodeOrTitle.replace(/\.pdf$/i, '')}`
    : `${paper.name} (${paper.code}) - Previous Year Question Paper (${paper.yearSpan})`;

  doc.setTextColor(251, 245, 233);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(cleanPdf(subtitle), margin + 5, y + 15.5);

  const scheduleTag = options.dateLabel ? `Schedule: ${options.dateLabel} | ` : '';
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(213, 191, 168);
  doc.text(
    cleanPdf(
      `${scheduleTag}Board Exam: ${paper.examDate} | Max Marks: ${paper.totalMarks} | Time: ${paper.durationMinutes} mins | ${questions.length} Curated PYQs`
    ),
    margin + 5,
    y + 21.5
  );
  y += 30;

  // General Instructions
  doc.setFillColor(250, 247, 242);
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.3);
  const instLines = paper.generalInstructions.flatMap((line, i) =>
    doc.splitTextToSize(cleanPdf(`${i + 1}. ${line}`), maxW - 8)
  );
  const instHeight = instLines.length * 4 + 7;
  doc.roundedRect(margin, y, maxW, instHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(122, 18, 34);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('General Instructions:', margin + 4, y + 5);
  doc.setTextColor(31, 8, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(instLines, margin + 4, y + 9.5);
  y += instHeight + 6;

  // Questions
  for (const q of questions) {
    const headerStr = cleanPdf(
      `Q${q.number}. [Sec ${q.section} | ${q.marks}M | ${q.pyqYear} | ${q.chapter}]`
    );
    const promptLines = doc.splitTextToSize(cleanPdf(q.prompt), maxW - 4);
    const passageLines = q.passage
      ? doc.splitTextToSize(cleanPdf(`Case / Extract: ${q.passage}`), maxW - 6)
      : [];
    const optionLines =
      q.type === 'mcq' && q.options
        ? q.options.flatMap((opt, idx) =>
            doc.splitTextToSize(
              cleanPdf(`(${String.fromCharCode(65 + idx)}) ${opt}`),
              maxW - 8
            )
          )
        : [];

    const estHeight =
      8 +
      passageLines.length * 3.8 +
      promptLines.length * 4.2 +
      optionLines.length * 4 +
      6;
    ensureSpace(Math.min(estHeight, 70));

    doc.setTextColor(122, 18, 34);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(headerStr, margin, y);
    y += 4.5;

    if (passageLines.length > 0) {
      doc.setTextColor(92, 59, 64);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      for (const pl of passageLines) {
        ensureSpace(5);
        doc.text(pl, margin + 3, y);
        y += 3.8;
      }
      y += 1;
    }

    doc.setTextColor(31, 8, 12);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    for (const ln of promptLines) {
      ensureSpace(5);
      doc.text(ln, margin + 1, y);
      y += 4.2;
    }

    if (optionLines.length > 0) {
      y += 0.8;
      doc.setFontSize(8.5);
      for (const ol of optionLines) {
        ensureSpace(5);
        doc.text(ol, margin + 4, y);
        y += 4;
      }
    }

    if (includeAnswers) {
      y += 1.5;
      doc.setTextColor(18, 102, 65);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      if (q.type === 'mcq' && typeof q.correctOptionIndex === 'number') {
        const ansLetter = String.fromCharCode(65 + q.correctOptionIndex);
        const ansText = cleanPdf(
          `Answer: (${ansLetter}) - ${q.explanation}`
        );
        const ansWrapped = doc.splitTextToSize(ansText, maxW - 6);
        for (const al of ansWrapped) {
          ensureSpace(4.5);
          doc.text(al, margin + 3, y);
          y += 3.8;
        }
      } else {
        const msLines = (q.markingScheme ?? []).flatMap((pt) =>
          doc.splitTextToSize(cleanPdf(`- ${pt}`), maxW - 8)
        );
        ensureSpace(6);
        doc.text('CBSE Marking Scheme / Value Points:', margin + 3, y);
        y += 3.8;
        doc.setFont('helvetica', 'normal');
        for (const ml of msLines) {
          ensureSpace(4.5);
          doc.text(ml, margin + 5, y);
          y += 3.7;
        }
      }
    }

    y += 4.5;
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(120, 95, 98);
    doc.text(
      cleanPdf(`VENI-VIDI-VICI | CBSE Class 12 ${paper.name} (${paper.code}) Board 2027 PYQ Paper`),
      margin,
      pageH - 8
    );
    doc.text(`Page ${p} of ${totalPages}`, pageW - margin, pageH - 8, {
      align: 'right',
    });
  }

  return doc;
}

export function generateBoardPyqPdfBlob(
  paper: BoardPyqPaper,
  options: GeneratedBoardPdfOptions = {}
): Blob {
  const doc = buildBoardPyqPdfDocument(paper, options);
  return doc.output('blob');
}

export function exportBoardPyqPaperToPdf(
  paper: BoardPyqPaper,
  includeAnswers: boolean
): void {
  const doc = buildBoardPyqPdfDocument(paper, { includeAnswers });
  const suffix = includeAnswers ? 'PYQ-With-Solutions' : 'PYQ-Question-Paper';
  doc.save(`VENI-VIDI-VICI-${paper.shortName.replace(/\s+/g, '-')}-${suffix}.pdf`);
}
