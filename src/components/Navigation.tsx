'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, PieChart, Settings, Plus } from 'lucide-react';
import { clsx } from 'clsx';

export const Navigation = ({ onAddClick }: { onAddClick: () => void }) => {
  const pathname = usePathname();

  const tabs = [
    { name: 'Beranda', href: '/', icon: Home },
    { name: 'Laporan', href: '/laporan', icon: PieChart },
    { name: 'Pengaturan', href: '/pengaturan', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center">
      <div className="relative flex h-20 w-full max-w-md items-center justify-around border-t border-slate-100 bg-white px-4 pb-2 shadow-lg">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;
          const Icon = tab.icon;

          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={clsx(
                'flex flex-col items-center gap-1 transition-colors',
                isActive ? 'text-slate-900' : 'text-slate-400'
              )}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{tab.name}</span>
            </Link>
          );
        })}

        {/* Floating Action Button */}
        <button
          onClick={onAddClick}
          className="absolute -top-6 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-slate-900 text-white shadow-xl ring-4 ring-white transition-transform active:scale-90"
          aria-label="Tambah Transaksi"
        >
          <Plus size={32} />
        </button>
      </div>
    </nav>
  );
};
