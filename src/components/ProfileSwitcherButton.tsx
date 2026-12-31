'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import { useProfiles } from '@/hooks/useProfiles';
import { getProfileColorOption } from '@/constants/profiles';
import { Icon } from './ui/Icon';
import { ProfileSwitcherModal } from './ProfileSwitcherModal';

export const ProfileSwitcherButton = ({ className }: { className?: string }) => {
  const { activeProfile, isMounted } = useProfiles();
  const [isOpen, setIsOpen] = useState(false);

  if (!isMounted || !activeProfile) return null;

  const colorOpt = getProfileColorOption(activeProfile.color);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Ganti Profil"
        className={clsx(
          'liquid-glass-button flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-2.5 transition-transform active:scale-95',
          className
        )}
      >
        <span
          className={clsx(
            'flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
            colorOpt.badgeClass
          )}
        >
          <Icon name={activeProfile.icon} size={13} />
        </span>
        <span className="max-w-[140px] truncate text-xs font-bold text-slate-900 dark:text-slate-50">
          {activeProfile.name}
        </span>
        <ChevronDown
          size={14}
          className="shrink-0 text-slate-500 dark:text-slate-400"
        />
      </button>

      <ProfileSwitcherModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
};
