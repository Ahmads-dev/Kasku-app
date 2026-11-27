'use client';

import { useState, useRef } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { Navigation } from '@/components/Navigation';
import { TransactionModal } from '@/components/TransactionModal';
import { Download, Upload, Trash2, Info, ChevronDown, Smartphone } from 'lucide-react';
import { clsx } from 'clsx';

export default function Pengaturan() {
  const { transactions, addTransaction, resetData, importData, isMounted } = useTransactions();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showPwaGuide, setShowPwaGuide] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isMounted) return null;

  const handleExport = () => {
    const dataStr = JSON.stringify(transactions, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = `kasku-backup-${new Date().toISOString().split('T')[0]}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (Array.isArray(json)) {
          if (confirm('Impor data akan menggantikan data saat ini. Lanjutkan?')) {
            importData(json);
            alert('Data berhasil diimpor!');
          }
        } else {
          alert('Format file tidak valid.');
        }
      } catch (err) {
        alert('Gagal membaca file.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (confirm('Apakah Anda yakin ingin menghapus SEMUA data? Tindakan ini tidak dapat dibatalkan.')) {
      if (confirm('Konfirmasi sekali lagi: Hapus semua data?')) {
        resetData();
        alert('Semua data telah dihapus.');
      }
    }
  };

  return (
    <main className="pb-24">
      <header className="sticky top-0 z-40 bg-white/80 p-6 backdrop-blur-md">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">Pengaturan</h1>
      </header>

      <div className="space-y-6 px-6">
        {/* Backup & Restore Section */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Data & Cadangan</h3>
          <div className="space-y-3">
            <button
              onClick={handleExport}
              className="flex w-full items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm active:scale-[0.98]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Download size={24} />
              </div>
              <div className="flex flex-1 flex-col items-start">
                <span className="text-sm font-bold">Ekspor Data</span>
                <span className="text-[10px] font-medium text-slate-400">Unduh cadangan ke file JSON</span>
              </div>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm active:scale-[0.98]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Upload size={24} />
              </div>
              <div className="flex flex-1 flex-col items-start">
                <span className="text-sm font-bold">Impor Data</span>
                <span className="text-[10px] font-medium text-slate-400">Pulihkan data dari file cadangan</span>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImport}
                accept=".json"
                className="hidden"
              />
            </button>

            <button
              onClick={handleReset}
              className="flex w-full items-center gap-4 rounded-2xl border border-slate-50 bg-rose-50 p-4 active:scale-[0.98]"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-rose-600 shadow-sm">
                <Trash2 size={24} />
              </div>
              <div className="flex flex-1 flex-col items-start text-rose-900">
                <span className="text-sm font-bold text-rose-600">Hapus Semua Data</span>
                <span className="text-[10px] font-medium text-rose-400">Reset aplikasi ke kondisi awal</span>
              </div>
            </button>
          </div>
        </section>

        {/* PWA Guide Section */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Aplikasi</h3>
          <div className="card space-y-4 overflow-hidden p-0">
            <button
              onClick={() => setShowPwaGuide(!showPwaGuide)}
              className="flex w-full items-center gap-4 p-4 active:bg-slate-50"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
                <Smartphone size={24} />
              </div>
              <div className="flex flex-1 flex-col items-start">
                <span className="text-sm font-bold">Instal di Android</span>
                <span className="text-[10px] font-medium text-slate-400">Gunakan KasKu seperti aplikasi asli</span>
              </div>
              <ChevronDown 
                size={20} 
                className={clsx('text-slate-400 transition-transform', showPwaGuide && 'rotate-180')} 
              />
            </button>
            
            {showPwaGuide && (
              <div className="border-t border-slate-50 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
                <ol className="list-decimal space-y-3 pl-4 font-medium">
                  <li>Buka <span className="font-bold text-slate-900">KasKu</span> di Google Chrome.</li>
                  <li>Ketuk ikon <span className="font-bold text-slate-900">Tiga Titik (⋮)</span> di pojok kanan atas.</li>
                  <li>Pilih <span className="font-bold text-slate-900">&quot;Tambahkan ke Layar Utama&quot;</span> atau <span className="font-bold text-slate-900">&quot;Instal Aplikasi&quot;</span>.</li>
                  <li>KasKu kini muncul di daftar aplikasi Anda dan siap digunakan offline!</li>
                </ol>
              </div>
            )}
          </div>
        </section>

        {/* About Section */}
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Tentang</h3>
          <div className="card flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
              <Info size={24} />
            </div>
            <div className="flex flex-1 flex-col">
              <span className="text-sm font-bold">KasKu v1.0.0</span>
              <p className="mt-1 text-xs font-medium leading-relaxed text-slate-500">
                Aplikasi pelacak keuangan pribadi yang cepat, ringan, dan aman. Semua data Anda disimpan secara lokal di perangkat Anda.
              </p>
            </div>
          </div>
        </section>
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
