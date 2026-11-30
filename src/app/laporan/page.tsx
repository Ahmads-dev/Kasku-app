'use client';

import { useState, useMemo } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { formatCurrency } from '@/lib/utils';
import { CATEGORIES } from '@/constants/categories';
import { Icon } from '@/components/ui/Icon';
import { Transaction } from '@/types';
import { ChevronLeft, ChevronRight, ArrowUp, ArrowDown } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, PieLabelRenderProps } from 'recharts';
import { clsx } from 'clsx';

const CATEGORY_COLOR_HEX: Array<[string, string]> = [
  ['orange', '#f97316'],
  ['blue', '#3b82f6'],
  ['pink', '#ec4899'],
  ['yellow', '#eab308'],
  ['purple', '#a855f7'],
  ['red', '#ef4444'],
  ['emerald', '#10b981'],
  ['indigo', '#6366f1'],
];

function getCategoryHexColor(colorClass?: string): string {
  if (!colorClass) return '#64748b';
  const match = CATEGORY_COLOR_HEX.find(([key]) => colorClass.includes(key));
  return match ? match[1] : '#64748b';
}

function filterExpensesByMonth(
  transactions: Transaction[],
  month: number,
  year: number
): Transaction[] {
  return transactions.filter((t) => {
    if (t.type !== 'expense') return false;
    const parts = t.date.split('-').map(Number);
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      const [tYear, tMonth] = parts;
      return tMonth - 1 === month && tYear === year;
    }
    const tDate = new Date(t.date);
    return tDate.getMonth() === month && tDate.getFullYear() === year;
  });
}

function sumByCategory(expenses: Transaction[]): Record<string, number> {
  const map: Record<string, number> = {};
  expenses.forEach((t) => {
    const key = t.category || 'lainnya';
    map[key] = (map[key] || 0) + t.amount;
  });
  return map;
}

export default function Laporan() {
  const { transactions, isMounted } = useTransactions();
  const [currentDate, setCurrentDate] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const selectedMonth = currentDate.getMonth();
  const selectedYear = currentDate.getFullYear();

  const prevDate = useMemo(
    () => new Date(selectedYear, selectedMonth - 1, 1),
    [selectedYear, selectedMonth]
  );

  const monthlyExpenses = useMemo(
    () => filterExpensesByMonth(transactions, selectedMonth, selectedYear),
    [transactions, selectedMonth, selectedYear]
  );

  const prevMonthExpenses = useMemo(
    () => filterExpensesByMonth(transactions, prevDate.getMonth(), prevDate.getFullYear()),
    [transactions, prevDate]
  );

  const totalExpense = useMemo(
    () => monthlyExpenses.reduce((acc, t) => acc + t.amount, 0),
    [monthlyExpenses]
  );

  const prevTotalExpense = useMemo(
    () => prevMonthExpenses.reduce((acc, t) => acc + t.amount, 0),
    [prevMonthExpenses]
  );

  const reportData = useMemo(() => {
    const currentMap = sumByCategory(monthlyExpenses);
    const prevMap = sumByCategory(prevMonthExpenses);

    return Object.entries(currentMap)
      .map(([id, amount]) => {
        const category = CATEGORIES.find((c) => c.id === id);
        const prevAmount = prevMap[id] || 0;
        const changePct =
          prevAmount > 0 ? ((amount - prevAmount) / prevAmount) * 100 : null;

        return {
          id,
          name: category?.name || 'Lainnya',
          amount,
          prevAmount,
          changePct,
          percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
          color: getCategoryHexColor(category?.color),
          icon: category?.icon || 'HelpCircle',
          bgClass: category?.color || 'bg-slate-100 text-slate-500',
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [monthlyExpenses, prevMonthExpenses, totalExpense]);

  if (!isMounted) return null;

  const hasChartData = reportData.length > 0 && totalExpense > 0;
  const chartData = hasChartData
    ? reportData
    : [{ id: 'empty', name: 'Belum ada pengeluaran', amount: 1, color: '#e2e8f0', icon: '' }];

  const totalChangePct =
    prevTotalExpense > 0 && totalExpense > 0
      ? ((totalExpense - prevTotalExpense) / prevTotalExpense) * 100
      : null;

  const monthName = new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(currentDate);
  const yearLabel = currentDate.getFullYear();

  const today = new Date();
  const isCurrentMonth =
    selectedYear === today.getFullYear() && selectedMonth === today.getMonth();

  const changeMonth = (offset: number) => {
    if (offset > 0 && isCurrentMonth) return;
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1)
    );
  };

  const renderCategoryIcon = (props: PieLabelRenderProps) => {
    if (!hasChartData) return null;
    const percent = Number(props.percent ?? 0);
    if (percent < 0.08) return null;

    const index = Number(props.index ?? -1);
    const entry = reportData[index];
    if (!entry) return null;

    const cx = Number(props.cx ?? 0);
    const cy = Number(props.cy ?? 0);
    const innerRadius = Number(props.innerRadius ?? 0);
    const outerRadius = Number(props.outerRadius ?? 0);
    const midAngle = Number(props.midAngle ?? 0);

    const radius = innerRadius + (outerRadius - innerRadius) / 2;
    const radian = Math.PI / 180;
    const x = cx + radius * Math.cos(-midAngle * radian);
    const y = cy + radius * Math.sin(-midAngle * radian);

    return (
      <g transform={`translate(${x - 9}, ${y - 9})`} style={{ pointerEvents: 'none' }}>
        <Icon name={entry.icon} size={18} color="#ffffff" strokeWidth={2.25} />
      </g>
    );
  };

  return (
    <main className="pb-28">
      <header className="sticky top-0 z-40 bg-[#F4F7FB]/75 px-6 pb-4 pt-6 backdrop-blur-xl">
        <h1 className="text-center text-base font-bold tracking-tight text-slate-500">
          Analisis Pengeluaran
        </h1>
        <div className="mt-3 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Bulan sebelumnya"
            className="liquid-glass-button flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition-transform hover:scale-105 active:scale-95"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="min-w-[130px] text-center">
            <p className="text-2xl font-black capitalize leading-tight text-slate-900">
              {monthName}
            </p>
            <p className="text-xs font-semibold text-slate-400">{yearLabel}</p>
          </div>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            disabled={isCurrentMonth}
            aria-label="Bulan berikutnya"
            className={clsx(
              'liquid-glass-button flex h-10 w-10 items-center justify-center rounded-full transition-transform',
              isCurrentMonth
                ? 'pointer-events-none cursor-default opacity-30'
                : 'text-slate-700 hover:scale-105 active:scale-95'
            )}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </header>

      <div className="space-y-6 px-6">
        {/* Interactive Donut Chart with Center Summary */}
        <div className="relative mx-auto h-72 w-full max-w-[320px]">
          <ResponsiveContainer width="100%" height={288}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={86}
                outerRadius={128}
                paddingAngle={hasChartData && reportData.length > 1 ? 3 : 0}
                cornerRadius={hasChartData ? 6 : 0}
                dataKey="amount"
                stroke="none"
                labelLine={false}
                label={renderCategoryIcon}
                isAnimationActive={hasChartData}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${entry.id}-${index}`} fill={entry.color} />
                ))}
              </Pie>
              {hasChartData && (
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                  }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
            <h2 className="text-xl font-black tracking-tight text-slate-900 tabular-nums sm:text-2xl">
              {formatCurrency(totalExpense)}
            </h2>
            {totalExpense === 0 ? (
              <p className="mt-1 max-w-[140px] text-[11px] font-medium leading-snug text-slate-400">
                Belum ada pengeluaran bulan ini
              </p>
            ) : totalChangePct === null ? (
              <p className="mt-1 max-w-[140px] text-[11px] font-medium leading-snug text-slate-400">
                Belum ada data bulan lalu
              </p>
            ) : totalChangePct === 0 ? (
              <p className="mt-1 max-w-[140px] text-[11px] font-medium leading-snug text-slate-500">
                Pengeluaran sama dengan bulan lalu
              </p>
            ) : (
              <p className="mt-1 max-w-[145px] text-[11px] font-medium leading-snug text-slate-500">
                Kamu mengeluarkan{' '}
                <span
                  className={clsx(
                    'inline-flex items-center font-bold tabular-nums',
                    totalChangePct > 0 ? 'text-rose-500' : 'text-emerald-600'
                  )}
                >
                  {totalChangePct > 0 ? <ArrowUp size={11} /> : <ArrowDown size={11} />}
                  {Math.abs(Math.round(totalChangePct))}%
                </span>{' '}
                dibandingkan bulan lalu
              </p>
            )}
          </div>
        </div>

        {/* Comparison Sub-header */}
        <div className="flex items-center justify-between border-b border-slate-200/70 pb-3 text-xs">
          <span className="font-medium text-slate-500">Dibandingkan dengan</span>
          <span className="font-bold text-slate-800">Pengeluaran bulan lalu</span>
        </div>

        {/* Category Breakdown List */}
        {reportData.length === 0 ? (
          <p className="liquid-glass-card rounded-2xl py-8 text-center text-sm font-medium text-slate-500">
            Tidak ada data pengeluaran pada bulan ini
          </p>
        ) : (
          <div className="space-y-3">
            {reportData.map((item) => (
              <div key={item.id} className="liquid-glass-card space-y-2.5 rounded-2xl p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div
                      className={clsx(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                        item.bgClass
                      )}
                    >
                      <Icon name={item.icon} size={18} />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {item.name}
                      </span>
                      <span className="text-sm font-black text-slate-900 tabular-nums">
                        {formatCurrency(item.amount)}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {item.changePct === null ? (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                        Baru
                      </span>
                    ) : item.changePct === 0 ? (
                      <span className="text-xs font-bold text-slate-400 tabular-nums">0%</span>
                    ) : (
                      <span
                        className={clsx(
                          'inline-flex items-center gap-0.5 text-xs font-bold tabular-nums',
                          item.changePct > 0 ? 'text-rose-500' : 'text-emerald-600'
                        )}
                      >
                        {item.changePct > 0 ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                        {Math.abs(Math.round(item.changePct))}%
                      </span>
                    )}
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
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

    </main>
  );
}
