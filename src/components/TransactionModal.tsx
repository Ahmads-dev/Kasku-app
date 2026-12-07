'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Camera, LoaderCircle, X } from 'lucide-react';
import { CATEGORIES } from '@/constants/categories';
import { Transaction, TransactionType, CategoryId } from '@/types';
import { useCurrency } from '@/hooks/useCurrency';
import { Icon } from './ui/Icon';
import { clsx } from 'clsx';
import { compressImage } from '@/utils/compressImage';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  editingTransaction?: Transaction | null;
  onDelete?: (id: string) => void;
}

export const TransactionModal = ({
  isOpen,
  onClose,
  onSave,
  editingTransaction,
  onDelete,
}: TransactionModalProps) => {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<CategoryId>('makan');
  const [date, setDate] = useState<string>(new Date().toLocaleDateString('en-CA'));
  const [note, setNote] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scanControllerRef = useRef<AbortController | null>(null);

  const { symbol, currencyOption } = useCurrency();
  const hasDecimals = currencyOption.fractionDigits > 0;

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      const formatted = new Intl.NumberFormat(currencyOption.locale, {
        minimumFractionDigits: 0,
        maximumFractionDigits: currencyOption.fractionDigits,
      }).format(editingTransaction.amount);
      setAmount(formatted);
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setNote(editingTransaction.note);
    } else {
      setType('expense');
      setAmount('');
      setCategory('makan');
      setDate(new Date().toLocaleDateString('en-CA'));
      setNote('');
    }
    setScanError(null);
    setIsScanning(false);
  }, [editingTransaction, isOpen, currencyOption.locale, currencyOption.fractionDigits]);

  useEffect(() => {
    if (!isOpen) {
      scanControllerRef.current?.abort();
      scanControllerRef.current = null;
    }
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const filteredCategories = CATEGORIES.filter(
    (c) => c.type === type || c.type === 'both'
  );

  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = hasDecimals
      ? parseFloat(amount.replace(/,/g, ''))
      : parseFloat(amount.replace(/[^0-9]/g, ''));
    if (isNaN(numAmount) || numAmount <= 0) return;

    // Block future-dated transactions
    if (date > today) return;

    onSave({
      type,
      amount: numAmount,
      category,
      date,
      note,
    });
    onClose();
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (!hasDecimals) {
      const value = raw.replace(/[^0-9]/g, '');
      if (value === '') {
        setAmount('');
        return;
      }
      const formatted = new Intl.NumberFormat(currencyOption.locale).format(parseInt(value, 10));
      setAmount(formatted);
      return;
    }

    // For 2-decimal currencies (en-US grouping with '.' decimal separator)
    const cleaned = raw.replace(/[^0-9.]/g, '');
    if (cleaned === '') {
      setAmount('');
      return;
    }
    const dotIndex = cleaned.indexOf('.');
    const intRaw = dotIndex === -1 ? cleaned : cleaned.slice(0, dotIndex);
    const decRaw =
      dotIndex === -1
        ? ''
        : cleaned.slice(dotIndex + 1).replace(/\./g, '').slice(0, currencyOption.fractionDigits);

    const formattedInt =
      intRaw === ''
        ? '0'
        : new Intl.NumberFormat('en-US').format(parseInt(intRaw, 10));

    setAmount(dotIndex === -1 ? formattedInt : `${formattedInt}.${decRaw}`);
  };

  const handleReceiptSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setScanError('Pilih file gambar nota yang valid.');
      return;
    }

    const controller = new AbortController();
    scanControllerRef.current = controller;
    setScanError(null);
    setIsScanning(true);

    try {
      const { imageBase64, mimeType } = await compressImage(file);
      const response = await fetch('/api/scan-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          imageBase64,
          mimeType,
          categories: CATEGORIES.map(({ id, name }) => ({ id, name })),
        }),
      });

      let result: unknown;
      try {
        result = await response.json();
      } catch {
        throw new Error('Respons pemindaian nota tidak valid.');
      }

      if (!response.ok) {
        const message =
          typeof result === 'object' &&
          result !== null &&
          'error' in result &&
          typeof result.error === 'string'
            ? result.error
            : 'Nota gagal dibaca. Silakan coba lagi.';
        throw new Error(message);
      }

      if (
        typeof result !== 'object' ||
        result === null ||
        !('amount' in result) ||
        typeof result.amount !== 'number' ||
        !Number.isFinite(result.amount) ||
        result.amount <= 0 ||
        !('type' in result) ||
        (result.type !== 'expense' && result.type !== 'income') ||
        !('date' in result) ||
        typeof result.date !== 'string' ||
        !('category' in result) ||
        typeof result.category !== 'string' ||
        !('note' in result) ||
        typeof result.note !== 'string'
      ) {
        throw new Error('Detail transaksi dari nota tidak lengkap atau tidak valid.');
      }

      const matchedCategory = CATEGORIES.find((item) => item.id === result.category);
      if (!matchedCategory) {
        throw new Error('Kategori transaksi dari nota tidak dikenali.');
      }

      setType(result.type);
      setAmount(
        new Intl.NumberFormat(currencyOption.locale, {
          minimumFractionDigits: 0,
          maximumFractionDigits: currencyOption.fractionDigits,
        }).format(result.amount)
      );
      setDate(result.date);
      setCategory(matchedCategory.id);
      setNote(result.note.slice(0, 50));
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      setScanError(
        error instanceof Error ? error.message : 'Nota gagal dibaca. Silakan coba lagi.'
      );
    } finally {
      if (scanControllerRef.current === controller) {
        scanControllerRef.current = null;
        setIsScanning(false);
      }
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/35 backdrop-blur-sm dark:bg-black/60">
      <div className="liquid-glass-card max-h-[92vh] w-full max-w-md animate-slide-up overflow-y-auto rounded-t-[32px] !bg-[var(--glass-modal-bg)] p-6 pb-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            {editingTransaction ? 'Ubah Transaksi' : 'Tambah Transaksi'}
          </h2>
          <button
            onClick={onClose}
            className="liquid-glass-button flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-transform active:scale-95 dark:text-slate-300"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleReceiptSelected}
              className="hidden"
              aria-label="Pilih atau foto nota"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isScanning}
              className="liquid-glass-card flex w-full items-center gap-3 rounded-2xl bg-indigo-50/70 p-4 text-left transition-all active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 dark:bg-indigo-500/10"
            >
              <span className="liquid-glass-button flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-indigo-600 dark:text-indigo-300">
                {isScanning ? (
                  <LoaderCircle size={21} className="animate-spin" />
                ) : (
                  <Camera size={21} />
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  {isScanning ? 'Membaca detail nota...' : 'Scan Nota Otomatis'}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {isScanning
                    ? 'Mohon tunggu sebentar'
                    : 'Foto atau unggah nota untuk mengisi form'}
                </span>
              </span>
            </button>
            {scanError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200/70 bg-rose-50/70 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-400/20 dark:bg-rose-950/30 dark:text-rose-300"
              >
                {scanError}
              </p>
            )}
          </div>

          {/* Type Toggle */}
          <div className="flex rounded-2xl border border-white/80 bg-slate-200/50 p-1 backdrop-blur-md dark:border-white/10 dark:bg-slate-800/60">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={clsx(
                'flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all',
                type === 'expense'
                  ? 'liquid-glass-button text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={clsx(
                'flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all',
                type === 'income'
                  ? 'liquid-glass-button text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              )}
            >
              Pemasukan
            </button>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Nominal
            </label>
            <div className="flex items-center border-b-2 border-slate-200/70 focus-within:border-slate-900 dark:border-white/15 dark:focus-within:border-white">
              <span className="mr-2 shrink-0 text-2xl font-bold text-slate-400 dark:text-slate-500">
                {symbol}
              </span>
              <input
                type="text"
                inputMode={hasDecimals ? 'decimal' : 'numeric'}
                value={amount}
                onChange={handleAmountChange}
                placeholder={hasDecimals ? '0.00' : '0'}
                className="w-full bg-transparent py-2 text-3xl font-bold text-slate-900 tabular-nums outline-none placeholder:text-slate-400 dark:text-slate-50 dark:placeholder:text-slate-600"
                required
              />
            </div>
          </div>

          {/* Category Grid */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Kategori
            </label>
            <div className="grid grid-cols-4 gap-3">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div
                    className={clsx(
                      'flex h-14 w-14 items-center justify-center rounded-2xl transition-all',
                      category === cat.id
                        ? 'scale-110 bg-slate-900 text-white shadow-md dark:bg-slate-50 dark:text-slate-900'
                        : 'border border-white/80 bg-white/60 text-slate-500 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-400'
                    )}
                  >
                    <Icon name={cat.icon} size={24} />
                  </div>
                  <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Date & Note */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Tanggal
              </label>
              <input
                type="date"
                value={date}
                max={today}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-white/80 bg-white/70 px-4 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-slate-900 dark:border-white/15 dark:bg-slate-800/70 dark:text-slate-50 dark:focus:border-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Catatan
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Mis: Makan siang"
                className="w-full rounded-xl border border-white/80 bg-white/70 px-4 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-900 dark:border-white/15 dark:bg-slate-800/70 dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus:border-white"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            {editingTransaction && onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(editingTransaction.id);
                  onClose();
                }}
                className="btn btn-secondary text-rose-600 dark:text-rose-400"
              >
                Hapus
              </button>
            )}
            <button type="submit" className="btn btn-primary flex-1">
              Simpan Transaksi
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
