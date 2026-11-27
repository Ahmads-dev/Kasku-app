'use client';

import { useState } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { Navigation } from '@/components/Navigation';
import { TransactionModal } from '@/components/TransactionModal';
import { formatCurrency, getMonthYear, formatDate } from '@/lib/utils';
import { CATEGORIES } from '@/constants/categories';
import { Icon } from '@/components/ui/Icon';
import { Transaction } from '@/types';
import { ChevronLeft, ChevronRight, Search, Filter } from 'lucide-react';
import { clsx } from 'clsx';

export default function Dashboard() {
  const {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    isMounted,
  } = useTransactions();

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

  const totalBalance = transactions.reduce((acc, t) => {
    return t.type === 'income' ? acc + t.amount : acc - t.amount;
  }, 0);

  const monthlyIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const monthlyExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const changeMonth = (offset: number) => {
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
    <main className="pb-24">
      {/* Header & Month Filter */}
      <header className="sticky top-0 z-40 bg-white/80 p-6 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black tracking-tight text-slate-900">KasKu</h1>
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
            <button onClick={() => changeMonth(-1)} className="p-1 text-slate-500">
              <ChevronLeft size={20} />
            </button>
            <span className="min-w-[100px] text-center text-sm font-bold">
              {getMonthYear(currentDate)}
            </span>
            <button onClick={() => changeMonth(1)} className="p-1 text-slate-500">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="space-y-6 px-6">
        {/* Balance Card */}
        <div className="card bg-slate-900 text-white">
          <p className="text-xs font-medium text-slate-400">Total Saldo Keseluruhan</p>
          <h2 className="mt-1 text-3xl font-black tabular-nums">
            {formatCurrency(totalBalance)}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-800 pt-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Pemasukan</p>
              <p className="font-bold text-emerald-400 tabular-nums">+{formatCurrency(monthlyIncome)}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Pengeluaran</p>
              <p className="font-bold text-rose-400 tabular-nums">-{formatCurrency(monthlyExpense)}</p>
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Cari transaksi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl bg-slate-100 py-3 pl-10 pr-4 text-sm font-medium outline-none focus:ring-2 focus:ring-slate-900/5"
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
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-100 text-slate-500'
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
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 rounded-full bg-slate-50 p-4">
                <Search size={32} className="text-slate-300" />
              </div>
              <p className="font-bold text-slate-400">Belum ada transaksi bulan ini</p>
            </div>
          ) : (
            sortedDates.map((date) => (
              <div key={date} className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {date === new Date().toISOString().split('T')[0] ? 'Hari Ini' : formatDate(date)}
                </p>
                <div className="space-y-3">
                  {groupedTransactions[date].map((t) => {
                    const category = CATEGORIES.find((c) => c.id === t.category);
                    return (
                      <button
                        key={t.id}
                        onClick={() => handleEditClick(t)}
                        className="flex w-full items-center gap-4 rounded-2xl border border-slate-50 bg-white p-3 shadow-sm transition-active active:scale-[0.98]"
                      >
                        <div className={clsx('flex h-12 w-12 items-center justify-center rounded-xl', category?.color || 'bg-slate-100 text-slate-500')}>
                          <Icon name={category?.icon || 'HelpCircle'} size={20} />
                        </div>
                        <div className="flex flex-1 flex-col items-start overflow-hidden">
                          <span className="w-full truncate text-left text-sm font-bold">
                            {t.note || category?.name}
                          </span>
                          <span className="text-[10px] font-medium text-slate-400">
                            {category?.name}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className={clsx('text-sm font-black tabular-nums', t.type === 'income' ? 'text-emerald-600' : 'text-slate-900')}>
                            {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount).replace('Rp', '').trim()}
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

      <Navigation onAddClick={() => setIsModalOpen(true)} />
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
