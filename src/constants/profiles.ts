import { ProfileColorId } from '@/types';

export const PROFILE_ICONS = [
  'User',
  'Users',
  'Home',
  'Briefcase',
  'Wallet',
  'PiggyBank',
  'Heart',
  'ShoppingBag',
] as const;

export interface ProfileColorOption {
  id: ProfileColorId;
  label: string;
  badgeClass: string;
  dotClass: string;
}

export const PROFILE_COLORS: ProfileColorOption[] = [
  {
    id: 'indigo',
    label: 'Indigo',
    badgeClass: 'bg-indigo-100/90 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300',
    dotClass: 'bg-indigo-500',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    badgeClass: 'bg-emerald-100/90 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300',
    dotClass: 'bg-emerald-500',
  },
  {
    id: 'rose',
    label: 'Rose',
    badgeClass: 'bg-rose-100/90 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300',
    dotClass: 'bg-rose-500',
  },
  {
    id: 'amber',
    label: 'Amber',
    badgeClass: 'bg-amber-100/90 text-amber-600 dark:bg-amber-500/20 dark:text-amber-300',
    dotClass: 'bg-amber-500',
  },
  {
    id: 'sky',
    label: 'Sky',
    badgeClass: 'bg-sky-100/90 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300',
    dotClass: 'bg-sky-500',
  },
  {
    id: 'purple',
    label: 'Purple',
    badgeClass: 'bg-purple-100/90 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300',
    dotClass: 'bg-purple-500',
  },
];

export function getProfileColorOption(colorId?: ProfileColorId): ProfileColorOption {
  return PROFILE_COLORS.find((c) => c.id === colorId) ?? PROFILE_COLORS[0];
}
