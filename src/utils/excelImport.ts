import * as XLSX from 'xlsx';
import { CATEGORIES } from '@/constants/categories';
import { CategoryId, Transaction, TransactionType } from '@/types';

export interface ExcelParseResult {
  transactions: Omit<Transaction, 'id' | 'createdAt'>[];
  skippedCount: number;
}

function getRowValue(row: Record<string, unknown>, keys: string[]): unknown {
  const entries = Object.entries(row);
  for (const key of keys) {
    const match = entries.find(([k]) => k.trim().toLowerCase() === key);
    if (match !== undefined && match[1] !== '' && match[1] !== null && match[1] !== undefined) {
      return match[1];
    }
  }
  return undefined;
}

function parseType(raw: unknown): TransactionType | null {
  if (typeof raw !== 'string') return null;
  const val = raw.trim().toLowerCase();
  if (val === 'pemasukan' || val === 'income' || val === 'masuk') return 'income';
  if (val === 'pengeluaran' || val === 'expense' || val === 'keluar') return 'expense';
  return null;
}

function formatLocalYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDate(raw: unknown, todayYmd: string): string | null {
  let ymd: string | null = null;

  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    ymd = formatLocalYmd(raw);
  } else if (typeof raw === 'number' && Number.isFinite(raw)) {
    const parsed = XLSX.SSF.parse_date_code(raw);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      ymd = `${parsed.y}-${String(parsed.m).padStart(2, '0')}-${String(parsed.d).padStart(2, '0')}`;
    }
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      ymd = trimmed;
    } else {
      const dmyMatch = trimmed.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
      if (dmyMatch) {
        const day = Number(dmyMatch[1]);
        const month = Number(dmyMatch[2]);
        const year = Number(dmyMatch[3]);
        const dt = new Date(year, month - 1, day);
        if (dt.getFullYear() === year && dt.getMonth() === month - 1 && dt.getDate() === day) {
          ymd = formatLocalYmd(dt);
        }
      } else {
        const fallback = new Date(trimmed);
        if (!Number.isNaN(fallback.getTime())) {
          ymd = formatLocalYmd(fallback);
        }
      }
    }
  }

  if (!ymd || ymd > todayYmd) return null;
  // Verify calendar validity for YYYY-MM-DD
  const [y, m, d] = ymd.split('-').map(Number);
  const check = new Date(y, m - 1, d);
  if (check.getFullYear() !== y || check.getMonth() !== m - 1 || check.getDate() !== d) {
    return null;
  }
  return ymd;
}

function parseAmount(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? raw : null;
  }
  if (typeof raw !== 'string') return null;

  const cleaned = raw.trim().replace(/[^0-9.,-]/g, '');
  if (!cleaned) return null;

  let normalized = cleaned;
  if (cleaned.includes(',') && cleaned.includes('.')) {
    // Whichever appears last is the decimal separator
    if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
      normalized = cleaned.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = cleaned.replace(/,/g, '');
    }
  } else if (cleaned.includes(',')) {
    const parts = cleaned.split(',');
    normalized = parts.length === 2 && parts[1].length <= 2
      ? cleaned.replace(',', '.')
      : cleaned.replace(/,/g, '');
  } else if (cleaned.includes('.')) {
    const parts = cleaned.split('.');
    // Treat single dot followed by 3 digits (e.g. 50.000) as thousands separator
    if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
      normalized = cleaned.replace(/\./g, '');
    }
  }

  const num = Number.parseFloat(normalized);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function parseCategory(raw: unknown): CategoryId {
  if (typeof raw !== 'string') return 'lainnya';
  const val = raw.trim().toLowerCase();
  if (!val) return 'lainnya';

  const exact = CATEGORIES.find(
    (c) => c.id.toLowerCase() === val || c.name.toLowerCase() === val
  );
  if (exact) return exact.id;

  const partial = CATEGORIES.find(
    (c) => c.name.toLowerCase().includes(val) || val.includes(c.id.toLowerCase())
  );
  return partial ? partial.id : 'lainnya';
}

export async function parseExcelTransactions(file: File): Promise<ExcelParseResult> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return { transactions: [], skippedCount: 0 };
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  const todayYmd = formatLocalYmd(new Date());

  const transactions: Omit<Transaction, 'id' | 'createdAt'>[] = [];
  let skippedCount = 0;

  for (const row of rows) {
    const rawDate = getRowValue(row, ['tanggal', 'date', 'tgl']);
    const rawType = getRowValue(row, ['tipe', 'type', 'jenis']);
    const rawCategory = getRowValue(row, ['kategori', 'category']);
    const rawAmount = getRowValue(row, ['nominal', 'amount', 'jumlah', 'nilai']);
    const rawNote = getRowValue(row, ['catatan', 'note', 'keterangan', 'deskripsi', 'description']);

    const date = parseDate(rawDate, todayYmd);
    const type = parseType(rawType);
    const amount = parseAmount(rawAmount);

    if (!date || !type || !amount) {
      skippedCount += 1;
      continue;
    }

    transactions.push({
      date,
      type,
      category: parseCategory(rawCategory),
      amount,
      note: typeof rawNote === 'string' ? rawNote.trim() : String(rawNote ?? '').trim(),
    });
  }

  return { transactions, skippedCount };
}

export function downloadExcelTemplate(): void {
  const today = formatLocalYmd(new Date());
  const sampleRows = [
    {
      Tanggal: today,
      Tipe: 'Pengeluaran',
      Kategori: 'Makan & Minum',
      Nominal: 45000,
      Catatan: 'Makan siang',
    },
    {
      Tanggal: today,
      Tipe: 'Pemasukan',
      Kategori: 'Gaji',
      Nominal: 5000000,
      Catatan: 'Gaji bulanan',
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  worksheet['!cols'] = [
    { wch: 14 },
    { wch: 14 },
    { wch: 18 },
    { wch: 14 },
    { wch: 24 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transaksi');
  XLSX.writeFile(workbook, 'kasku-template-transaksi.xlsx');
}

export function exportTransactionsToExcel(
  transactions: Transaction[],
  profileName?: string
): void {
  const rows = transactions.map((t) => {
    const categoryName = CATEGORIES.find((c) => c.id === t.category)?.name ?? t.category;
    return {
      Tanggal: t.date,
      Tipe: t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      Kategori: categoryName,
      Nominal: t.amount,
      Catatan: t.note,
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(rows, {
    header: ['Tanggal', 'Tipe', 'Kategori', 'Nominal', 'Catatan'],
  });
  worksheet['!cols'] = [
    { wch: 14 },
    { wch: 14 },
    { wch: 18 },
    { wch: 14 },
    { wch: 24 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transaksi');
  const now = new Date();
  const yyyyMm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const safeProfile = profileName
    ? profileName.trim().replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '')
    : '';
  const filename = safeProfile
    ? `KasKu-${safeProfile}-${yyyyMm}.xlsx`
    : `KasKu-Backup-${formatLocalYmd(now)}.xlsx`;
  XLSX.writeFile(workbook, filename);
}
