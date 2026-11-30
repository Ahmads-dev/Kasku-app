'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { CATEGORIES } from '@/constants/categories';
import { Transaction, TransactionType, CategoryId } from '@/types';
import { Icon } from './ui/Icon';
import { clsx } from 'clsx';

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

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(editingTransaction.amount.toString());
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
  }, [editingTransaction, isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const filteredCategories = CATEGORIES.filter(
    (c) => c.type === type || c.type === 'both'
  );

  const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount.replace(/[^0-9]/g, ''));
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
    const value = e.target.value.replace(/[^0-9]/g, '');
    if (value === '') {
      setAmount('');
      return;
    }
    const formatted = new Intl.NumberFormat('id-ID').format(parseInt(value));
    setAmount(formatted);
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/35 backdrop-blur-sm">
      <div className="liquid-glass-card max-h-[92vh] w-full max-w-md animate-slide-up overflow-y-auto rounded-t-[32px] p-6 pb-8 !bg-white/85">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            {editingTransaction ? 'Ubah Transaksi' : 'Tambah Transaksi'}
          </h2>
          <button
            onClick={onClose}
            className="liquid-glass-button flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-transform active:scale-95"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Type Toggle */}
          <div className="flex rounded-2xl border border-white/80 bg-slate-200/50 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={clsx(
                'flex-1 rounded-xl py-2.5 text-sm font-semibold transition-all',
                type === 'expense'
                  ? 'liquid-glass-button text-rose-600'
                  : 'text-slate-500'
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
                  ? 'liquid-glass-button text-emerald-600'
                  : 'text-slate-500'
              )}
            >
              Pemasukan
            </button>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Nominal
            </label>
            <div className="relative">
              <span className="absolute left-0 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-400">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={amount}
                onChange={handleAmountChange}
                placeholder="0"
                className="w-full border-b-2 border-slate-200/70 bg-transparent py-2 pl-10 text-3xl font-bold tabular-nums outline-none focus:border-slate-900"
                required
              />
            </div>
          </div>

          {/* Category Grid */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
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
                        ? 'scale-110 bg-slate-900 text-white shadow-md'
                        : 'border border-white/80 bg-white/60 text-slate-500'
                    )}
                  >
                    <Icon name={cat.icon} size={24} />
                  </div>
                  <span className="text-[10px] font-medium text-slate-600">
                    {cat.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Date & Note */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tanggal
              </label>
              <input
                type="date"
                value={date}
                max={today}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-white/80 bg-white/70 px-4 py-2.5 text-sm font-medium outline-none focus:border-slate-900"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Catatan
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Mis: Makan siang"
                className="w-full rounded-xl border border-white/80 bg-white/70 px-4 py-2.5 text-sm font-medium outline-none focus:border-slate-900"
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
                className="btn btn-secondary text-rose-600"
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
