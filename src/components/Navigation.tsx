'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, PieChart, Settings } from 'lucide-react';
import { clsx } from 'clsx';

export const Navigation = () => {
  const pathname = usePathname();

  const tabs = [
    { name: 'Beranda', href: '/', icon: Home },
    { name: 'Laporan', href: '/laporan', icon: PieChart },
    { name: 'Pengaturan', href: '/pengaturan', icon: Settings },
  ];

  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.href === pathname)
  );

  return (
    <nav className="pointer-events-none fixed bottom-4 left-0 right-0 z-40 flex justify-center px-4">
      <div className="pointer-events-auto liquid-glass-card flex h-16 w-full max-w-[380px] items-center rounded-full p-1.5">
        <div className="relative grid w-full grid-cols-3 items-center">
          <div
            aria-hidden="true"
            className="liquid-glass-button pointer-events-none absolute inset-y-0 left-0 w-1/3 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform [backface-visibility:hidden]"
            style={{ transform: `translate3d(${activeIndex * 100}%, 0, 0)` }}
          />
          {tabs.map((tab) => {
            const isActive = pathname === tab.href;
            const Icon = tab.icon;

            return (
              <Link
                key={tab.name}
                href={tab.href}
                className={clsx(
                  'relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-1.5 transition-[transform,color] duration-200 active:scale-90',
                  isActive
                    ? 'text-slate-900 dark:text-slate-50'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                )}
              >
                <Icon
                  size={21}
                  strokeWidth={isActive ? 2.5 : 2}
                  className={clsx(
                    'transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    isActive ? 'scale-105' : 'scale-100'
                  )}
                />
                <span
                  className={clsx(
                    'text-[10px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    isActive ? 'scale-105 font-bold' : 'scale-100 font-medium'
                  )}
                >
                  {tab.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
