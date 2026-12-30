'use client';

import { useState, useRef } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { useCurrency } from '@/hooks/useCurrency';
import { useTheme, type ThemeMode } from '@/hooks/useTheme';
import { useProfiles } from '@/hooks/useProfiles';
import { getProfileColorOption } from '@/constants/profiles';
import { CURRENCIES } from '@/utils/formatCurrency';
import { downloadExcelTemplate, exportTransactionsToExcel, parseExcelTransactions } from '@/utils/excelImport';
import { TransactionModal } from '@/components/TransactionModal';
import { ProfileSwitcherModal } from '@/components/ProfileSwitcherModal';
import { Icon } from '@/components/ui/Icon';
import { Download, Upload, Trash2, Info, ChevronDown, ChevronRight, Smartphone, Coins, Sun, Moon, Monitor } from 'lucide-react';
import { clsx } from 'clsx';

export default function Pengaturan() {
  const { transactions, addTransaction, resetData, mergeTransactions, isMounted } = useTransactions();
  const { currencyCode, setCurrencyCode } = useCurrency();
  const { theme, setTheme } = useTheme();
  const { activeProfile, profiles } = useProfiles();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [showPwaGuide, setShowPwaGuide] = useState(false);
  const [excelFeedback, setExcelFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);

  if (!isMounted) return null;

  const handleExport = () => {
    exportTransactionsToExcel(transactions, activeProfile?.name);
  };

  const handleReset = () => {
    if (confirm('Apakah Anda yakin ingin menghapus SEMUA data? Tindakan ini tidak dapat dibatalkan.')) {
      if (confirm('Konfirmasi sekali lagi: Hapus semua data?')) {
        resetData();
        alert('Semua data telah dihapus.');
      }
    }
  };

  const handleExcelImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const { transactions: parsed, skippedCount } = await parseExcelTransactions(file);
      if (parsed.length === 0) {
        setExcelFeedback({
          type: 'error',
          message: 'Tidak ada baris transaksi valid yang ditemukan. Pastikan format sesuai template.',
        });
        return;
      }

      mergeTransactions(parsed);
      const skippedNote = skippedCount > 0 ? ` (${skippedCount} baris dilewati karena tidak valid)` : '';
      setExcelFeedback({
        type: 'success',
        message: `${parsed.length} transaksi berhasil diimpor dari Excel${skippedNote}.`,
      });
    } catch {
      setExcelFeedback({
        type: 'error',
        message: 'Gagal membaca file Excel/CSV. Pastikan file tidak rusak.',
      });
    }
  };

  const themeOptions: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
    { id: 'light', label: 'Terang', icon: Sun },
    { id: 'dark', label: 'Gelap', icon: Moon },
    { id: 'system', label: 'Sistem', icon: Monitor },
  ];

  return (
    <main className="pb-28">
      <header className="sticky top-0 z-40 bg-[var(--glass-header-bg)] p-6 backdrop-blur-xl">
        <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-50">Pengaturan</h1>
      </header>

      <div className="space-y-6 px-6">
        {/* Profile Management Section */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Profil Keuangan
          </h3>
          <button
            type="button"
            onClick={() => setIsProfileModalOpen(true)}
            className="liquid-glass-card flex w-full items-center gap-4 rounded-2xl p-4 text-left transition-transform active:scale-[0.98]"
          >
            <div
              className={clsx(
                'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl',
                getProfileColorOption(activeProfile?.color).badgeClass
              )}
            >
              <Icon name={activeProfile?.icon || 'User'} size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                  {activeProfile?.name || 'Pribadi'}
                </span>
                <span className="rounded-full bg-slate-900/10 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-white/10 dark:text-slate-300">
                  {profiles.length} Profil
                </span>
              </div>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                Ketuk untuk ganti, buat, ubah nama, atau hapus profil
              </span>
            </div>
            <ChevronRight size={18} className="shrink-0 text-slate-400 dark:text-slate-500" />
          </button>
        </section>

        {/* Appearance & Theme Section */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tampilan &amp; Tema
          </h3>
          <div className="liquid-glass-card space-y-4 rounded-2xl p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50/90 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                <Sun size={22} className="dark:hidden" />
                <Moon size={22} className="hidden dark:block" />
              </div>
              <div className="flex flex-1 flex-col">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-50">Mode Tampilan</span>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  Pilih tema terang, gelap, atau ikuti perangkat
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/80 bg-slate-200/50 p-1 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60">
              {themeOptions.map((opt) => {
                const IconComponent = opt.icon;
                const isActive = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    aria-pressed={isActive}
                    className={clsx(
                      'flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all active:scale-95',
                      isActive
                        ? 'liquid-glass-button text-slate-900 dark:text-slate-50'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    )}
                  >
                    <IconComponent size={15} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Currency Preference Section */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Preferensi Mata Uang</h3>
          <div className="liquid-glass-card space-y-4 rounded-2xl p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50/90 text-amber-500 dark:bg-amber-500/20 dark:text-amber-300">
                <Coins size={24} />
              </div>
              <div className="flex flex-1 flex-col">
                <label htmlFor="base-currency-select" className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  Mata Uang Utama
                </label>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  Pilih simbol dan format angka aktif
                </span>
              </div>
            </div>

            <div className="relative">
              <select
                id="base-currency-select"
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value)}
                className="liquid-glass-button w-full appearance-none rounded-xl py-3 pl-4 pr-10 text-sm font-bold text-slate-900 outline-none transition-all focus:ring-2 focus:ring-slate-900/15 dark:text-slate-50 dark:focus:ring-white/20"
              >
                {CURRENCIES.map((c) => (
                  <option
                    key={c.code}
                    value={c.code}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-50"
                  >
                    {c.code} ({c.symbol}) — {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400"
              />
            </div>

            <p className="text-[11px] font-medium leading-relaxed text-slate-500 dark:text-slate-400">
              Catatan: Perubahan mata uang hanya mengganti simbol dan format angka tanpa konversi kurs.
            </p>
          </div>
        </section>

        {/* Backup & Restore Section */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Data & Cadangan</h3>
          <div className="space-y-3">
            <button
              onClick={handleExport}
              className="liquid-glass-card flex w-full items-center gap-4 rounded-2xl p-4 transition-transform active:scale-[0.98]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50/90 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
                <Download size={24} />
              </div>
              <div className="flex flex-1 flex-col items-start">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-50">Ekspor Data</span>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  Unduh cadangan data ke file Excel (.xlsx)
                </span>
              </div>
            </button>

            <div className="liquid-glass-card space-y-3 rounded-2xl p-4">
              <button
                type="button"
                onClick={() => excelInputRef.current?.click()}
                className="flex w-full items-center gap-4 text-left transition-transform active:scale-[0.99]"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50/90 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                  <Upload size={24} />
                </div>
                <div className="flex flex-1 flex-col items-start">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-50">Impor Data</span>
                  <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    Pulihkan atau gabungkan transaksi dari file Excel (.xlsx)
                  </span>
                </div>
              </button>
              <input
                type="file"
                ref={excelInputRef}
                onChange={handleExcelImport}
                accept=".xlsx,.xls,.csv"
                className="hidden"
              />

              <div className="flex items-center justify-between gap-2 border-t border-white/60 pt-3 dark:border-white/10">
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  Kolom: Tanggal, Tipe, Kategori, Nominal, Catatan
                </span>
                <button
                  type="button"
                  onClick={downloadExcelTemplate}
                  className="liquid-glass-button shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-slate-800 transition-transform active:scale-95 dark:text-slate-100"
                >
                  Unduh Template Excel
                </button>
              </div>

              {excelFeedback && (
                <p
                  role="status"
                  className={clsx(
                    'rounded-xl px-3 py-2 text-xs font-semibold',
                    excelFeedback.type === 'success'
                      ? 'bg-emerald-50/90 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-rose-50/90 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                  )}
                >
                  {excelFeedback.message}
                </p>
              )}
            </div>

            <button
              onClick={handleReset}
              className="liquid-glass-card flex w-full items-center gap-4 rounded-2xl !bg-rose-50/75 p-4 transition-transform active:scale-[0.98] dark:!bg-rose-950/40"
            >
              <div className="liquid-glass-button flex h-12 w-12 items-center justify-center rounded-xl text-rose-600 dark:text-rose-400">
                <Trash2 size={24} />
              </div>
              <div className="flex flex-1 flex-col items-start text-rose-900 dark:text-rose-200">
                <span className="text-sm font-bold text-rose-600 dark:text-rose-400">Hapus Semua Data</span>
                <span className="text-[10px] font-medium text-rose-400 dark:text-rose-300/75">Reset aplikasi ke kondisi awal</span>
              </div>
            </button>
          </div>
        </section>

        {/* PWA Guide Section */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Aplikasi</h3>
          <div className="liquid-glass-card space-y-4 overflow-hidden rounded-2xl p-0">
            <button
              onClick={() => setShowPwaGuide(!showPwaGuide)}
              className="flex w-full items-center gap-4 p-4 transition-colors active:bg-white/40 dark:active:bg-white/5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-white/15 dark:text-slate-50">
                <Smartphone size={24} />
              </div>
              <div className="flex flex-1 flex-col items-start">
                <span className="text-sm font-bold text-slate-900 dark:text-slate-50">Instal di Android</span>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Gunakan KasKu seperti aplikasi asli</span>
              </div>
              <ChevronDown 
                size={20} 
                className={clsx('text-slate-400 transition-transform', showPwaGuide && 'rotate-180')} 
              />
            </button>
            
            {showPwaGuide && (
              <div className="border-t border-white/70 bg-white/50 p-4 text-sm leading-relaxed text-slate-600 dark:border-white/10 dark:bg-slate-900/40 dark:text-slate-300">
                <ol className="list-decimal space-y-3 pl-4 font-medium">
                  <li>Buka <span className="font-bold text-slate-900 dark:text-slate-50">KasKu</span> di Google Chrome.</li>
                  <li>Ketuk ikon <span className="font-bold text-slate-900 dark:text-slate-50">Tiga Titik (⋮)</span> di pojok kanan atas.</li>
                  <li>Pilih <span className="font-bold text-slate-900 dark:text-slate-50">&quot;Tambahkan ke Layar Utama&quot;</span> atau <span className="font-bold text-slate-900 dark:text-slate-50">&quot;Instal Aplikasi&quot;</span>.</li>
                  <li>KasKu kini muncul di daftar aplikasi Anda dan siap digunakan offline!</li>
                </ol>
              </div>
            )}
          </div>
        </section>

        {/* About Section */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Tentang</h3>
          <div className="liquid-glass-card flex items-start gap-4 rounded-2xl p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/70 text-slate-500 dark:bg-white/10 dark:text-slate-300">
              <Info size={24} />
            </div>
            <div className="flex flex-1 flex-col">
              <span className="text-sm font-bold text-slate-900 dark:text-slate-50">KasKu v2.0.0</span>
              <p className="mt-1 text-xs font-medium leading-relaxed text-slate-500 dark:text-slate-400">
                Aplikasi pelacak keuangan pribadi yang cepat, ringan, dan aman. Semua data Anda disimpan secara lokal di perangkat Anda.
              </p>
            </div>
          </div>
        </section>
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={addTransaction}
      />

      <ProfileSwitcherModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />
    </main>
  );
}
