'use client';

import { useState, useMemo } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { Navigation } from '@/components/Navigation';
import { TransactionModal } from '@/components/TransactionModal';
import { formatCurrency, getMonthYear } from '@/lib/utils';
import { CATEGORIES } from '@/constants/categories';
import { Icon } from '@/components/ui/Icon';
import { ChevronLeft, ChevronRight, PieChart as PieIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { clsx } from 'clsx';

export default function Laporan() {
  const { transactions, addTransaction, isMounted } = useTransactions();
  const [currentDate, setCurrentDate] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const selectedMonth = currentDate.getMonth();
  const selectedYear = currentDate.getFullYear();

  const monthlyExpenses = useMemo(() => {
    return transactions.filter((t) => {
      if (t.type !== 'expense') return false;
      const parts = t.date.split('-').map(Number);
      if (parts.length === 3 && !parts.some(Number.isNaN)) {
        const [year, month] = parts;
        return month - 1 === selectedMonth && year === selectedYear;
      }
      const tDate = new Date(t.date);
      return (
        tDate.getMonth() === selectedMonth &&
        tDate.getFullYear() === selectedYear
      );
    });
  }, [transactions, selectedMonth, selectedYear]);

  const totalExpense = useMemo(
    () => monthlyExpenses.reduce((acc, t) => acc + t.amount, 0),
    [monthlyExpenses]
  );

  const reportData = useMemo(() => {
    const categoriesMap: Record<string, number> = {};

    monthlyExpenses.forEach((t) => {
      const categoryKey = t.category || 'lainnya';
      categoriesMap[categoryKey] = (categoriesMap[categoryKey] || 0) + t.amount;
    });

    return Object.entries(categoriesMap)
      .map(([id, amount]) => {
        const category = CATEGORIES.find((c) => c.id === id);
        return {
          id,
          name: category?.name || 'Lainnya',
          amount,
          percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
          color: category?.color.includes('orange') ? '#f97316' :
                 category?.color.includes('blue') ? '#3b82f6' :
                 category?.color.includes('pink') ? '#ec4899' :
                 category?.color.includes('yellow') ? '#eab308' :
                 category?.color.includes('purple') ? '#a855f7' :
                 category?.color.includes('red') ? '#ef4444' :
                 category?.color.includes('emerald') ? '#10b981' :
                 category?.color.includes('indigo') ? '#6366f1' : '#64748b',
          icon: category?.icon || 'HelpCircle',
          bgClass: category?.color || 'bg-slate-100 text-slate-500'
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [monthlyExpenses, totalExpense]);

  if (!isMounted) return null;

  const hasChartData = reportData.length > 0 && totalExpense > 0;
  const chartData = hasChartData
    ? reportData
    : [{ id: 'empty', name: 'Tidak ada pengeluaran', amount: 1, color: '#e2e8f0' }];

  const changeMonth = (offset: number) => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1)
    );
  };

  return (
    <main className="pb-24">
      <header className="sticky top-0 z-40 bg-white/80 p-6 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Laporan</h1>
          <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Bulan sebelumnya"
              className="rounded-lg p-1 text-slate-500 transition-colors hover:bg-white hover:text-slate-900 active:scale-95"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="min-w-[100px] text-center text-sm font-bold">
              {getMonthYear(currentDate)}
            </span>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Bulan berikutnya"
              className="rounded-lg p-1 text-slate-500 transition-colors hover:bg-white hover:text-slate-900 active:scale-95"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="space-y-8 px-6">
        {/* Summary Card */}
        <div className="card text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Pengeluaran</p>
          <h2 className="mt-1 text-3xl font-black text-rose-600 tabular-nums">
            {formatCurrency(totalExpense)}
          </h2>
        </div>

        {/* Chart */}
        <div className="relative h-64 w-full">
          <ResponsiveContainer width="100%" height={256}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={hasChartData ? 5 : 0}
                dataKey="amount"
                stroke="none"
                isAnimationActive={hasChartData}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${entry.id}-${index}`} fill={entry.color} />
                ))}
              </Pie>
              {hasChartData && (
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>
          {!hasChartData && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <PieIcon size={24} className="mb-1 text-slate-300" />
              <p className="text-xs font-bold text-slate-400">Belum ada data</p>
            </div>
          )}
        </div>

        {/* Breakdown List */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Rincian Kategori</h3>
          {reportData.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 py-8 text-center text-sm font-medium text-slate-400">
              Tidak ada data pengeluaran pada bulan ini
            </p>
          ) : (
            <div className="space-y-4">
              {reportData.map((item) => (
                <div key={item.id} className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className={clsx('flex h-10 w-10 items-center justify-center rounded-xl', item.bgClass)}>
                      <Icon name={item.icon} size={18} />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between">
                        <span className="text-sm font-bold text-slate-900">{item.name}</span>
                        <span className="text-sm font-black text-slate-900 tabular-nums">
                          {formatCurrency(item.amount)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[10px] font-medium text-slate-400">
                          {item.percentage.toFixed(1)}% dari total
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Navigation onAddClick={() => setIsModalOpen(true)} />
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={addTransaction}
      />
    </main>
  );
}
