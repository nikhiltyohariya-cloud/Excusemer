export interface StoredPyqPdfRecord {
  slotKey: string;
  fileName: string;
  sizeBytes: number;
  mimeType: string;
  updatedAtISO: string;
  blob: Blob;
}

export interface StoredPyqPdfMeta {
  slotKey: string;
  fileName: string;
  sizeBytes: number;
  mimeType: string;
  updatedAtISO: string;
}

const DB_NAME = 'vvv_pyq_pdfs_db';
const DB_VERSION = 1;
const STORE_NAME = 'pdfs';

function openPdfDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'slotKey' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open PDF IndexedDB'));
  });
}

export async function savePdfToIndexedDb(
  slotKey: string,
  file: File | Blob,
  explicitFileName?: string
): Promise<StoredPyqPdfMeta> {
  const db = await openPdfDb();
  const fileName =
    explicitFileName ??
    (file instanceof File ? file.name : `${slotKey}.pdf`);

  const record: StoredPyqPdfRecord = {
    slotKey,
    fileName,
    sizeBytes: file.size,
    mimeType: file.type || 'application/pdf',
    updatedAtISO: new Date().toISOString(),
    blob: file,
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(record);
    tx.oncomplete = () => {
      db.close();
      resolve({
        slotKey: record.slotKey,
        fileName: record.fileName,
        sizeBytes: record.sizeBytes,
        mimeType: record.mimeType,
        updatedAtISO: record.updatedAtISO,
      });
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to save PDF to IndexedDB'));
    };
  });
}

export async function getPdfFromIndexedDb(
  slotKey: string
): Promise<StoredPyqPdfRecord | null> {
  const db = await openPdfDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(slotKey);
    req.onsuccess = () => {
      db.close();
      resolve((req.result as StoredPyqPdfRecord | undefined) ?? null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error('Failed to read PDF from IndexedDB'));
    };
  });
}

export async function deletePdfFromIndexedDb(slotKey: string): Promise<void> {
  const db = await openPdfDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(slotKey);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Failed to delete PDF from IndexedDB'));
    };
  });
}

export async function listAllAttachedPdfMeta(): Promise<Record<string, StoredPyqPdfMeta>> {
  try {
    const db = await openPdfDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        db.close();
        const records = (req.result as StoredPyqPdfRecord[]) ?? [];
        const map: Record<string, StoredPyqPdfMeta> = {};
        for (const rec of records) {
          map[rec.slotKey] = {
            slotKey: rec.slotKey,
            fileName: rec.fileName,
            sizeBytes: rec.sizeBytes,
            mimeType: rec.mimeType,
            updatedAtISO: rec.updatedAtISO,
          };
        }
        resolve(map);
      };
      req.onerror = () => {
        db.close();
        reject(req.error ?? new Error('Failed to list PDFs'));
      };
    });
  } catch {
    return {};
  }
}

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\.pdf$/i, '')
    .replace(/[()[\]_\-\s]+/g, '')
    .trim();
}

export interface BulkMatchTarget {
  slotKey: string;
  expectedFileName: string;
  extraSetKeys?: { slotKey: string; expectedFileName: string }[];
}

export async function bulkImportPdfsToIndexedDb(
  files: File[],
  targets: BulkMatchTarget[]
): Promise<{
  matchedCount: number;
  unmatchedFiles: string[];
  updatedMeta: Record<string, StoredPyqPdfMeta>;
}> {
  const pdfFiles = files.filter(
    (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
  );

  let matchedCount = 0;
  const unmatchedFiles: string[] = [];

  // Build lookup slots (primary first, then extra sets)
  const allTargets: { slotKey: string; expectedFileName: string; used: boolean }[] = [];
  for (const t of targets) {
    allTargets.push({ slotKey: t.slotKey, expectedFileName: t.expectedFileName, used: false });
  }
  for (const t of targets) {
    for (const ex of t.extraSetKeys ?? []) {
      allTargets.push({ slotKey: ex.slotKey, expectedFileName: ex.expectedFileName, used: false });
    }
  }

  for (const file of pdfFiles) {
    const fileLower = file.name.toLowerCase();
    const fileNorm = normalizeName(file.name);

    // 1. Exact filename match (case-sensitive, then case-insensitive)
    let matched =
      allTargets.find((t) => !t.used && t.expectedFileName === file.name) ??
      allTargets.find((t) => !t.used && t.expectedFileName.toLowerCase() === fileLower);

    // 2. Normalized punctuation match (e.g. `61-1-1_History.pdf` vs `61-1-1 (History).pdf`)
    if (!matched) {
      matched = allTargets.find(
        (t) => !t.used && normalizeName(t.expectedFileName) === fileNorm
      );
    }

    // 3. Paper code prefix/substring match (e.g., 2385-1, 61-6-1, etc.)
    if (!matched) {
      const codeMatch = file.name.match(/\b(\d{4}-\d|\d{2}-\d-\d)\b/);
      if (codeMatch) {
        const codeToken = codeMatch[1].toLowerCase();
        matched = allTargets.find(
          (t) => !t.used && t.expectedFileName.toLowerCase().includes(codeToken)
        );
      }
    }

    if (matched) {
      matched.used = true;
      await savePdfToIndexedDb(matched.slotKey, file, file.name);
      matchedCount += 1;
    } else {
      unmatchedFiles.push(file.name);
    }
  }

  const updatedMeta = await listAllAttachedPdfMeta();
  return { matchedCount, unmatchedFiles, updatedMeta };
}

export function formatFileSizeKb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
