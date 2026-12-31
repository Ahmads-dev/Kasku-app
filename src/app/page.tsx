'use client';

import { useState } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { useCurrency } from '@/hooks/useCurrency';
import { TransactionModal } from '@/components/TransactionModal';
import { ProfileSwitcherButton } from '@/components/ProfileSwitcherButton';
import { getMonthYear, formatDate } from '@/lib/utils';
import { CATEGORIES } from '@/constants/categories';
import { Icon } from '@/components/ui/Icon';
import { Transaction } from '@/types';
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import { clsx } from 'clsx';

export default function Dashboard() {
  const {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    isMounted,
  } = useTransactions();

  const { fmt } = useCurrency();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

  if (!isMounted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center space-y-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900"></div>
        <p className="text-sm font-medium text-slate-500">Memuat KasKu...</p>
      </div>
    );
  }

  const selectedMonth = currentDate.getMonth();
  const selectedYear = currentDate.getFullYear();

  const filteredTransactions = transactions.filter((t) => {
    const tDate = new Date(t.date);
    const matchesMonth = tDate.getMonth() === selectedMonth && tDate.getFullYear() === selectedYear;
    const matchesSearch = t.note.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          CATEGORIES.find(c => c.id === t.category)?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === 'all' || t.type === filterType;
    return matchesMonth && matchesSearch && matchesFilter;
  });

  const monthlyIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const monthlyExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const monthlyBalance = monthlyIncome - monthlyExpense;

  const today = new Date();
  const isCurrentMonth =
    currentDate.getFullYear() === today.getFullYear() &&
    currentDate.getMonth() === today.getMonth();

  const changeMonth = (offset: number) => {
    if (offset > 0 && isCurrentMonth) return;
    const nextDate = new Date(currentDate);
    nextDate.setMonth(nextDate.getMonth() + offset);
    setCurrentDate(nextDate);
  };

  const handleEditClick = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleSave = (data: Omit<Transaction, 'id' | 'createdAt'>) => {
    if (editingTransaction) {
      updateTransaction(editingTransaction.id, data);
    } else {
      addTransaction(data);
    }
    setEditingTransaction(null);
  };

  // Group transactions by date
  const groupedTransactions: Record<string, Transaction[]> = {};
  filteredTransactions.forEach((t) => {
    if (!groupedTransactions[t.date]) {
      groupedTransactions[t.date] = [];
    }
    groupedTransactions[t.date].push(t);
  });

  const sortedDates = Object.keys(groupedTransactions).sort((a, b) => b.localeCompare(a));

  return (
    <main className="pb-28">
      {/* Header & Month Filter */}
      <header className="sticky top-0 z-40 bg-[var(--glass-header-bg)] p-6 backdrop-blur-xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-start">
            <h1 className="shrink-0 text-2xl font-black tracking-tight text-slate-900 dark:text-slate-50">KasKu</h1>
            <ProfileSwitcherButton className="min-w-0 shrink-0" />
          </div>
          <div className="liquid-glass-button flex w-full items-center justify-between gap-1 rounded-2xl p-1 sm:w-auto sm:shrink-0 sm:justify-center">
            <button onClick={() => changeMonth(-1)} className="rounded-xl p-1 text-slate-600 transition-colors hover:bg-white/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white">
              <ChevronLeft size={18} />
            </button>
            <span className="min-w-[88px] text-center text-xs font-bold text-slate-900 dark:text-slate-50">
              {getMonthYear(currentDate)}
            </span>
            <button
              onClick={() => changeMonth(1)}
              disabled={isCurrentMonth}
              className={clsx(
                'rounded-xl p-1 transition-colors',
                isCurrentMonth
                  ? 'pointer-events-none cursor-default opacity-30'
                  : 'text-slate-600 hover:bg-white/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
              )}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </header>

      <div className="space-y-6 px-6">
        {/* Balance Card */}
        <div className="liquid-glass-dark rounded-3xl p-5 text-white">
          <div className="relative z-10 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-slate-300/80">Saldo Bulan Ini</p>
              <h2 className="mt-1 text-3xl font-black tabular-nums">
                {fmt(monthlyBalance)}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingTransaction(null);
                setIsModalOpen(true);
              }}
              aria-label="Tambah Transaksi"
              className="liquid-glass-button flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-900 transition-transform hover:scale-105 active:scale-95 dark:text-slate-50"
            >
              <Plus size={22} strokeWidth={2.5} />
            </button>
          </div>
          <div className="relative z-10 mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300/70">Pemasukan</p>
              <p className="font-bold text-emerald-400 tabular-nums">+{fmt(monthlyIncome)}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300/70">Pengeluaran</p>
              <p className="font-bold text-rose-400 tabular-nums">-{fmt(monthlyExpense)}</p>
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Cari transaksi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="liquid-glass-card w-full rounded-2xl py-3 pl-10 pr-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-slate-900/10 dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus:ring-white/15"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'income', label: 'Pemasukan' },
              { id: 'expense', label: 'Pengeluaran' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id as any)}
                className={clsx(
                  'whitespace-nowrap rounded-full px-5 py-2 text-xs font-bold transition-all',
                  filterType === f.id
                    ? 'liquid-glass-button text-slate-900 dark:text-slate-50'
                    : 'liquid-glass-card text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Transactions List */}
        <div className="space-y-6">
          {sortedDates.length === 0 ? (
            <div className="liquid-glass-card flex flex-col items-center justify-center rounded-3xl py-12 text-center">
              <div className="mb-4 rounded-full bg-white/70 p-4 dark:bg-white/10">
                <Search size={32} className="text-slate-300 dark:text-slate-500" />
              </div>
              <p className="font-bold text-slate-500 dark:text-slate-400">Belum ada transaksi bulan ini</p>
            </div>
          ) : (
            sortedDates.map((date) => (
              <div key={date} className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {date === today.toLocaleDateString('en-CA') ? 'Hari Ini' : formatDate(date)}
                </p>
                <div className="space-y-3">
                  {groupedTransactions[date].map((t) => {
                    const category = CATEGORIES.find((c) => c.id === t.category);
                    return (
                      <button
                        key={t.id}
                        onClick={() => handleEditClick(t)}
                        className="liquid-glass-card flex w-full items-center gap-4 rounded-2xl p-3.5 transition-transform active:scale-[0.98]"
                      >
                        <div className={clsx('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', category?.color || 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400')}>
                          <Icon name={category?.icon || 'HelpCircle'} size={20} />
                        </div>
                        <div className="flex flex-1 flex-col items-start overflow-hidden">
                          <span className="w-full truncate text-left text-sm font-bold text-slate-900 dark:text-slate-50">
                            {t.note || category?.name}
                          </span>
                          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                            {category?.name}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className={clsx('text-sm font-black tabular-nums', t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-slate-50')}>
                            {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSave}
        editingTransaction={editingTransaction}
        onDelete={deleteTransaction}
      />
    </main>
  );
}
