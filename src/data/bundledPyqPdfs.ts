export interface BundledOfficialPdfEntry {
  slotKey: string;
  publicPath: string;
  fileName: string;
  sizeBytes: number;
  cbseYear: string;
  seriesCode: string;
}

// Restored 20 official CBSE History PYQ PDFs from the project archive (`public/pyq-pdfs/`),
// automatically mapped to their matching primary queue dates & Extra Sets 2/3.
export const BUNDLED_OFFICIAL_PDF_ENTRIES: BundledOfficialPdfEntry[] = [
  // Dec 22 — CBSE 2022 61-3-1
  {
    slotKey: 'pyq-arts-2026-12-22-his',
    publicPath: '/pyq-pdfs/61-3-1_History_d058ce52.pdf',
    fileName: '61-3-1_History.pdf',
    sizeBytes: 2324073,
    cbseYear: 'CBSE 2022',
    seriesCode: '61/3/1',
  },

  // Dec 28 — CBSE 2025 61-1-1 (History) + Sets 2 & 3
  {
    slotKey: 'pyq-arts-2026-12-28-his',
    publicPath: '/pyq-pdfs/61-1-1__History__4bd67d87.pdf',
    fileName: '61-1-1 (History).pdf',
    sizeBytes: 2343612,
    cbseYear: 'CBSE 2025',
    seriesCode: '61/1/1',
  },
  {
    slotKey: 'pyq-arts-2026-12-28-his-set2',
    publicPath: '/pyq-pdfs/61-1-2__History__36e9edb4.pdf',
    fileName: '61-1-2 (History).pdf',
    sizeBytes: 3633639,
    cbseYear: 'CBSE 2025',
    seriesCode: '61/1/2',
  },
  {
    slotKey: 'pyq-arts-2026-12-28-his-set3',
    publicPath: '/pyq-pdfs/61-1-3__History__39b0afaf.pdf',
    fileName: '61-1-3 (History).pdf',
    sizeBytes: 3630313,
    cbseYear: 'CBSE 2025',
    seriesCode: '61/1/3',
  },

  // Dec 30 — CBSE 2025 61-2-1 (History) + Sets 2 & 3
  {
    slotKey: 'pyq-arts-2026-12-30-his',
    publicPath: '/pyq-pdfs/61-2-1__History__27b2b0fb.pdf',
    fileName: '61-2-1 (History).pdf',
    sizeBytes: 2455096,
    cbseYear: 'CBSE 2025',
    seriesCode: '61/2/1',
  },
  {
    slotKey: 'pyq-arts-2026-12-30-his-set2',
    publicPath: '/pyq-pdfs/61-2-2__History__dacea9d5.pdf',
    fileName: '61-2-2 (History).pdf',
    sizeBytes: 2067868,
    cbseYear: 'CBSE 2025',
    seriesCode: '61/2/2',
  },
  {
    slotKey: 'pyq-arts-2026-12-30-his-set3',
    publicPath: '/pyq-pdfs/61-2-3__History__e6a77116.pdf',
    fileName: '61-2-3 (History).pdf',
    sizeBytes: 2070215,
    cbseYear: 'CBSE 2025',
    seriesCode: '61/2/3',
  },

  // Jan 19 — CBSE 2022 61-1-1 + Sets 2 & 3
  {
    slotKey: 'pyq-arts-2027-01-19-his',
    publicPath: '/pyq-pdfs/61-1-1_History_1a904f94.pdf',
    fileName: '61-1-1_History.pdf',
    sizeBytes: 2996553,
    cbseYear: 'CBSE 2022',
    seriesCode: '61/1/1',
  },
  {
    slotKey: 'pyq-arts-2027-01-19-his-set2',
    publicPath: '/pyq-pdfs/61-1-2_History_292ca4c1.pdf',
    fileName: '61-1-2_History.pdf',
    sizeBytes: 3014186,
    cbseYear: 'CBSE 2022',
    seriesCode: '61/1/2',
  },
  {
    slotKey: 'pyq-arts-2027-01-19-his-set3',
    publicPath: '/pyq-pdfs/61-1-3_History_e61a9447.pdf',
    fileName: '61-1-3_History.pdf',
    sizeBytes: 3017572,
    cbseYear: 'CBSE 2022',
    seriesCode: '61/1/3',
  },

  // Jan 21 — CBSE 2022 61-2-1 + Sets 2 & 3
  {
    slotKey: 'pyq-arts-2027-01-21-his',
    publicPath: '/pyq-pdfs/61-2-1_History_eb4ed636.pdf',
    fileName: '61-2-1_History.pdf',
    sizeBytes: 942465,
    cbseYear: 'CBSE 2022',
    seriesCode: '61/2/1',
  },
  {
    slotKey: 'pyq-arts-2027-01-21-his-set2',
    publicPath: '/pyq-pdfs/61-2-2_History_87532664.pdf',
    fileName: '61-2-2_History.pdf',
    sizeBytes: 980753,
    cbseYear: 'CBSE 2022',
    seriesCode: '61/2/2',
  },
  {
    slotKey: 'pyq-arts-2027-01-21-his-set3',
    publicPath: '/pyq-pdfs/61-2-3_History_43e7de22.pdf',
    fileName: '61-2-3_History.pdf',
    sizeBytes: 974944,
    cbseYear: 'CBSE 2022',
    seriesCode: '61/2/3',
  },

  // Jan 23 — CBSE 2026 61-3-1
  {
    slotKey: 'pyq-arts-2027-01-23-his',
    publicPath: '/pyq-pdfs/61-3-1_History_3263f853.pdf',
    fileName: '61-3-1_History.pdf',
    sizeBytes: 788325,
    cbseYear: 'CBSE 2026',
    seriesCode: '61/3/1',
  },

  // Jan 25 — CBSE 2024 61-1-1 + Sets 2 & 3
  {
    slotKey: 'pyq-arts-2027-01-25-his',
    publicPath: '/pyq-pdfs/61-1-1_History_20ac0071.pdf',
    fileName: '61-1-1 History.pdf',
    sizeBytes: 593975,
    cbseYear: 'CBSE 2024',
    seriesCode: '61/1/1',
  },
  {
    slotKey: 'pyq-arts-2027-01-25-his-set2',
    publicPath: '/pyq-pdfs/61-1-2_History_e127d753.pdf',
    fileName: '61-1-2 History.pdf',
    sizeBytes: 596299,
    cbseYear: 'CBSE 2024',
    seriesCode: '61/1/2',
  },
  {
    slotKey: 'pyq-arts-2027-01-25-his-set3',
    publicPath: '/pyq-pdfs/61-1-3_History_7774f363.pdf',
    fileName: '61-1-3 History.pdf',
    sizeBytes: 542076,
    cbseYear: 'CBSE 2024',
    seriesCode: '61/1/3',
  },

  // Jan 27 — CBSE 2024 61-2-1 + Sets 2 & 3
  {
    slotKey: 'pyq-arts-2027-01-27-his',
    publicPath: '/pyq-pdfs/61-2-1_History_e2c09d9e.pdf',
    fileName: '61-2-1 History.pdf',
    sizeBytes: 565963,
    cbseYear: 'CBSE 2024',
    seriesCode: '61/2/1',
  },
  {
    slotKey: 'pyq-arts-2027-01-27-his-set2',
    publicPath: '/pyq-pdfs/61-2-2_History_22db5750.pdf',
    fileName: '61-2-2 History.pdf',
    sizeBytes: 559462,
    cbseYear: 'CBSE 2024',
    seriesCode: '61/2/2',
  },
  {
    slotKey: 'pyq-arts-2027-01-27-his-set3',
    publicPath: '/pyq-pdfs/61-2-3_History_e7957064.pdf',
    fileName: '61-2-3 History.pdf',
    sizeBytes: 560899,
    cbseYear: 'CBSE 2024',
    seriesCode: '61/2/3',
  },
];

export const BUNDLED_OFFICIAL_PDF_BY_SLOT_KEY: Record<string, BundledOfficialPdfEntry> =
  Object.fromEntries(
    BUNDLED_OFFICIAL_PDF_ENTRIES.map((entry) => [entry.slotKey, entry])
  );
