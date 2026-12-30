'use client';

import { useState, useMemo } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { useCurrency } from '@/hooks/useCurrency';
import { CATEGORIES } from '@/constants/categories';
import { Icon } from '@/components/ui/Icon';
import { ProfileSwitcherButton } from '@/components/ProfileSwitcherButton';
import { Transaction, TransactionType } from '@/types';
import { ChevronLeft, ChevronRight, ArrowUp, ArrowDown } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  PieLabelRenderProps,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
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

function filterByMonthAndType(
  transactions: Transaction[],
  month: number,
  year: number,
  type?: TransactionType
): Transaction[] {
  return transactions.filter((t) => {
    if (type && t.type !== type) return false;
    const parts = t.date.split('-').map(Number);
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      const [tYear, tMonth] = parts;
      return tMonth - 1 === month && tYear === year;
    }
    const tDate = new Date(t.date);
    return tDate.getMonth() === month && tDate.getFullYear() === year;
  });
}

function sumByCategory(items: Transaction[]): Record<string, number> {
  const map: Record<string, number> = {};
  items.forEach((t) => {
    const key = t.category || 'lainnya';
    map[key] = (map[key] || 0) + t.amount;
  });
  return map;
}

function formatCompactAxis(value: number): string {
  if (value === 0) return '0';
  return new Intl.NumberFormat('id-ID', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export default function Laporan() {
  const { transactions, isMounted } = useTransactions();
  const { fmt } = useCurrency();
  const [activeTab, setActiveTab] = useState<TransactionType>('expense');
  const [currentDate, setCurrentDate] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const selectedMonth = currentDate.getMonth();
  const selectedYear = currentDate.getFullYear();

  const prevDate = useMemo(
    () => new Date(selectedYear, selectedMonth - 1, 1),
    [selectedYear, selectedMonth]
  );

  const monthlyAll = useMemo(
    () => filterByMonthAndType(transactions, selectedMonth, selectedYear),
    [transactions, selectedMonth, selectedYear]
  );

  const monthlyIncomeTotal = useMemo(
    () => monthlyAll.filter((t) => t.type === 'income').reduce((acc, t) => acc + t.amount, 0),
    [monthlyAll]
  );

  const monthlyExpenseTotal = useMemo(
    () => monthlyAll.filter((t) => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0),
    [monthlyAll]
  );

  const netBalance = monthlyIncomeTotal - monthlyExpenseTotal;

  const sixMonthData = useMemo(() => {
    const result: Array<{ label: string; income: number; expense: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(selectedYear, selectedMonth - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      const items = filterByMonthAndType(transactions, m, y);
      const income = items.filter((t) => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
      const expense = items.filter((t) => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
      result.push({
        label: new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d),
        income,
        expense,
      });
    }
    return result;
  }, [transactions, selectedMonth, selectedYear]);

  const currentItems = useMemo(
    () => filterByMonthAndType(transactions, selectedMonth, selectedYear, activeTab),
    [transactions, selectedMonth, selectedYear, activeTab]
  );

  const prevMonthItems = useMemo(
    () => filterByMonthAndType(transactions, prevDate.getMonth(), prevDate.getFullYear(), activeTab),
    [transactions, prevDate, activeTab]
  );

  const totalCurrent = useMemo(
    () => currentItems.reduce((acc, t) => acc + t.amount, 0),
    [currentItems]
  );

  const prevTotal = useMemo(
    () => prevMonthItems.reduce((acc, t) => acc + t.amount, 0),
    [prevMonthItems]
  );

  const reportData = useMemo(() => {
    const currentMap = sumByCategory(currentItems);
    const prevMap = sumByCategory(prevMonthItems);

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
          percentage: totalCurrent > 0 ? (amount / totalCurrent) * 100 : 0,
          color: getCategoryHexColor(category?.color),
          icon: category?.icon || 'HelpCircle',
          bgClass: category?.color || 'bg-slate-100 text-slate-500',
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [currentItems, prevMonthItems, totalCurrent]);

  if (!isMounted) return null;

  const isExpenseTab = activeTab === 'expense';
  const hasChartData = reportData.length > 0 && totalCurrent > 0;
  const chartData = hasChartData
    ? reportData
    : [{ id: 'empty', name: isExpenseTab ? 'Belum ada pengeluaran' : 'Belum ada pemasukan', amount: 1, color: 'rgba(148, 163, 184, 0.25)', icon: '' }];

  const totalChangePct =
    prevTotal > 0 && totalCurrent > 0
      ? ((totalCurrent - prevTotal) / prevTotal) * 100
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
      <header className="sticky top-0 z-40 bg-[var(--glass-header-bg)] px-6 pb-4 pt-6 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-bold tracking-tight text-slate-500 dark:text-slate-400">
            Laporan Keuangan
          </h1>
          <ProfileSwitcherButton />
        </div>
        <div className="mt-3 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Bulan sebelumnya"
            className="liquid-glass-button flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition-transform hover:scale-105 active:scale-95 dark:text-slate-200"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="min-w-[130px] text-center">
            <p className="text-2xl font-black capitalize leading-tight text-slate-900 dark:text-slate-50">
              {monthName}
            </p>
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">{yearLabel}</p>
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
                : 'text-slate-700 hover:scale-105 active:scale-95 dark:text-slate-200'
            )}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </header>

      <div className="space-y-6 px-6">
        {/* Net Balance & 6-Month Comparison Bar Chart */}
        <section className="liquid-glass-card space-y-4 rounded-3xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sisa Keuangan <span className="capitalize">{monthName}</span>
              </p>
              <h2
                className={clsx(
                  'mt-1 text-2xl font-black tracking-tight tabular-nums',
                  netBalance > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : netBalance < 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-900 dark:text-slate-50'
                )}
              >
                {fmt(netBalance)}
              </h2>
            </div>
            <div className="flex flex-col items-end gap-1 text-[11px] font-bold tabular-nums">
              <span className="text-emerald-600 dark:text-emerald-400">
                +{fmt(monthlyIncomeTotal)}
              </span>
              <span className="text-rose-500 dark:text-rose-400">
                -{fmt(monthlyExpenseTotal)}
              </span>
            </div>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height={176}>
              <BarChart
                data={sixMonthData}
                margin={{ top: 8, right: 4, left: -14, bottom: 0 }}
                barGap={3}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(148, 163, 184, 0.22)"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={formatCompactAxis}
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                  width={46}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                  formatter={(value, name) => [
                    fmt(Number(value ?? 0)),
                    name === 'income' ? 'Pemasukan' : 'Pengeluaran',
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid var(--glass-card-border)',
                    backgroundColor: 'var(--glass-modal-bg)',
                    color: 'var(--text-primary)',
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.2)',
                    fontSize: '12px',
                  }}
                  labelStyle={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: '2px' }}
                />
                <Bar dataKey="income" name="income" fill="#10B981" radius={[5, 5, 0, 0]} maxBarSize={14} />
                <Bar dataKey="expense" name="expense" fill="#EF4444" radius={[5, 5, 0, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-5 border-t border-white/60 pt-3 text-xs font-bold dark:border-white/10">
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
              <span>Pemasukan</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
              <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
              <span>Pengeluaran</span>
            </div>
          </div>
        </section>

        {/* Segmented Toggle: Pengeluaran vs Pemasukan */}
        <div className="flex rounded-2xl border border-white/80 bg-slate-200/50 p-1 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={() => setActiveTab('expense')}
            className={clsx(
              'flex-1 rounded-xl py-2.5 text-xs font-bold transition-all active:scale-[0.98]',
              isExpenseTab
                ? 'liquid-glass-button text-rose-600 dark:text-rose-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            )}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('income')}
            className={clsx(
              'flex-1 rounded-xl py-2.5 text-xs font-bold transition-all active:scale-[0.98]',
              !isExpenseTab
                ? 'liquid-glass-button text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            )}
          >
            Pemasukan
          </button>
        </div>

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
                  formatter={(value) => fmt(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid var(--glass-card-border)',
                    backgroundColor: 'var(--glass-modal-bg)',
                    color: 'var(--text-primary)',
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.2)',
                  }}
                  itemStyle={{ color: 'var(--text-primary)' }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
            <h2 className="text-xl font-black tracking-tight text-slate-900 tabular-nums dark:text-slate-50 sm:text-2xl">
              {fmt(totalCurrent)}
            </h2>
            {totalCurrent === 0 ? (
              <p className="mt-1 max-w-[140px] text-[11px] font-medium leading-snug text-slate-400 dark:text-slate-500">
                {isExpenseTab ? 'Belum ada pengeluaran bulan ini' : 'Belum ada pemasukan bulan ini'}
              </p>
            ) : totalChangePct === null ? (
              <p className="mt-1 max-w-[140px] text-[11px] font-medium leading-snug text-slate-400 dark:text-slate-500">
                Belum ada data bulan lalu
              </p>
            ) : totalChangePct === 0 ? (
              <p className="mt-1 max-w-[140px] text-[11px] font-medium leading-snug text-slate-500 dark:text-slate-400">
                {isExpenseTab ? 'Pengeluaran' : 'Pemasukan'} sama dengan bulan lalu
              </p>
            ) : (
              <p className="mt-1 max-w-[145px] text-[11px] font-medium leading-snug text-slate-500 dark:text-slate-400">
                {isExpenseTab ? 'Pengeluaran' : 'Pemasukan'}{' '}
                <span
                  className={clsx(
                    'inline-flex items-center font-bold tabular-nums',
                    isExpenseTab
                      ? totalChangePct > 0
                        ? 'text-rose-500 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                      : totalChangePct > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-500 dark:text-rose-400'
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
        <div className="flex items-center justify-between border-b border-slate-200/70 pb-3 text-xs dark:border-white/10">
          <span className="font-medium text-slate-500 dark:text-slate-400">Dibandingkan dengan</span>
          <span className="font-bold text-slate-800 dark:text-slate-200">
            {isExpenseTab ? 'Pengeluaran bulan lalu' : 'Pemasukan bulan lalu'}
          </span>
        </div>

        {/* Category Breakdown List */}
        {reportData.length === 0 ? (
          <p className="liquid-glass-card rounded-2xl py-8 text-center text-sm font-medium text-slate-500 dark:text-slate-400">
            {isExpenseTab
              ? 'Tidak ada data pengeluaran pada bulan ini'
              : 'Tidak ada data pemasukan pada bulan ini'}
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
                      <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                        {item.name}
                      </span>
                      <span className="text-sm font-black text-slate-900 tabular-nums dark:text-slate-50">
                        {fmt(item.amount)}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {item.changePct === null ? (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                        Baru
                      </span>
                    ) : item.changePct === 0 ? (
                      <span className="text-xs font-bold text-slate-400 tabular-nums dark:text-slate-500">0%</span>
                    ) : (
                      <span
                        className={clsx(
                          'inline-flex items-center gap-0.5 text-xs font-bold tabular-nums',
                          isExpenseTab
                            ? item.changePct > 0
                              ? 'text-rose-500 dark:text-rose-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                            : item.changePct > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-500 dark:text-rose-400'
                        )}
                      >
                        {item.changePct > 0 ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
                        {Math.abs(Math.round(item.changePct))}%
                      </span>
                    )}
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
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
