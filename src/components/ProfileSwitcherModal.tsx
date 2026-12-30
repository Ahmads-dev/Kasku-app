'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Pencil, Plus, Trash2, X, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';
import { Profile, ProfileColorId } from '@/types';
import { useProfiles } from '@/hooks/useProfiles';
import {
  PROFILE_ICONS,
  PROFILE_COLORS,
  getProfileColorOption,
} from '@/constants/profiles';
import { CURRENCIES, DEFAULT_CURRENCY_CODE } from '@/utils/formatCurrency';
import { Icon } from './ui/Icon';

interface ProfileSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ModalMode = 'list' | 'create' | 'edit' | 'confirm-delete';

export const ProfileSwitcherModal = ({
  isOpen,
  onClose,
}: ProfileSwitcherModalProps) => {
  if (!isOpen || typeof document === 'undefined') return null;
  return <ProfileSwitcherSheet onClose={onClose} />;
};

const ProfileSwitcherSheet = ({ onClose }: { onClose: () => void }) => {
  const {
    profiles,
    activeProfileId,
    switchProfile,
    createProfile,
    updateProfile,
    deleteProfile,
  } = useProfiles();

  const [mode, setMode] = useState<ModalMode>('list');
  const [targetProfile, setTargetProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<string>('User');
  const [color, setColor] = useState<ProfileColorId>('indigo');
  const [currencyCode, setCurrencyCode] = useState<string>(DEFAULT_CURRENCY_CODE);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setName('');
    setIcon('Users');
    setColor('emerald');
    setCurrencyCode(DEFAULT_CURRENCY_CODE);
    setError(null);
    setMode('create');
  };

  const openEdit = (profile: Profile) => {
    setTargetProfile(profile);
    setName(profile.name);
    setIcon(profile.icon);
    setColor(profile.color);
    setCurrencyCode(profile.currencyCode);
    setError(null);
    setMode('edit');
  };

  const openDeleteConfirm = (profile: Profile) => {
    if (profiles.length <= 1) return;
    setTargetProfile(profile);
    setError(null);
    setMode('confirm-delete');
  };

  const handleSelectProfile = (profileId: string) => {
    switchProfile(profileId);
    onClose();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Nama profil tidak boleh kosong.');
      return;
    }

    if (mode === 'create') {
      createProfile({ name: trimmed, icon, color, currencyCode });
      setMode('list');
      onClose();
    } else if (mode === 'edit' && targetProfile) {
      updateProfile(targetProfile.id, { name: trimmed, icon, color, currencyCode });
      setMode('list');
      setTargetProfile(null);
    }
  };

  const handleConfirmDelete = () => {
    if (!targetProfile || profiles.length <= 1) return;
    deleteProfile(targetProfile.id);
    setTargetProfile(null);
    setMode('list');
  };

  const title =
    mode === 'create'
      ? 'Profil Baru'
      : mode === 'edit'
      ? 'Ubah Profil'
      : mode === 'confirm-delete'
      ? 'Hapus Profil'
      : 'Ganti Profil';

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-900/35 backdrop-blur-sm dark:bg-black/60"
      onClick={onClose}
    >
      <div
        className="liquid-glass-card max-h-[92vh] w-full max-w-md animate-slide-up overflow-y-auto rounded-t-[32px] !bg-[var(--glass-modal-bg)] p-6 pb-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="liquid-glass-button flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-transform active:scale-95 dark:text-slate-300"
          >
            <X size={20} />
          </button>
        </div>

        {mode === 'list' && (
          <div className="space-y-4">
            <div className="space-y-2.5">
              {profiles.map((profile) => {
                const isActive = profile.id === activeProfileId;
                const colorOpt = getProfileColorOption(profile.color);

                return (
                  <div
                    key={profile.id}
                    className={clsx(
                      'liquid-glass-card flex items-center gap-3 rounded-2xl p-3 transition-all',
                      isActive && 'ring-2 ring-slate-900/20 dark:ring-white/30'
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectProfile(profile.id)}
                      className="flex flex-1 items-center gap-3 text-left transition-transform active:scale-[0.99]"
                    >
                      <div
                        className={clsx(
                          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                          colorOpt.badgeClass
                        )}
                      >
                        <Icon name={profile.icon} size={20} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                            {profile.name}
                          </span>
                          {isActive && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-300">
                              <Check size={10} strokeWidth={3} />
                              Aktif
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Mata uang: {profile.currencyCode}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(profile)}
                        aria-label={`Ubah ${profile.name}`}
                        className="liquid-glass-button flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition-transform active:scale-90 dark:text-slate-300"
                      >
                        <Pencil size={15} />
                      </button>
                      {profiles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => openDeleteConfirm(profile)}
                          aria-label={`Hapus ${profile.name}`}
                          className="liquid-glass-button flex h-9 w-9 items-center justify-center rounded-xl text-rose-500 transition-transform active:scale-90 dark:text-rose-400"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openCreate}
              className="btn btn-primary w-full gap-2 rounded-2xl py-3.5 text-sm shadow-lg"
            >
              <Plus size={18} strokeWidth={2.5} />
              <span>Buat Profil Baru</span>
            </button>
          </div>
        )}

        {(mode === 'create' || mode === 'edit') && (
          <form onSubmit={handleFormSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="profile-name-input"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Nama Profil
              </label>
              <input
                id="profile-name-input"
                type="text"
                maxLength={32}
                placeholder="Contoh: Keuangan Keluarga"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                autoFocus
                className="liquid-glass-card w-full rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-slate-900/15 dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus:ring-white/20"
              />
              {error && (
                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {error}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pilih Ikon
              </span>
              <div className="grid grid-cols-4 gap-2">
                {PROFILE_ICONS.map((iconName) => {
                  const selected = icon === iconName;
                  const colorOpt = getProfileColorOption(color);
                  return (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setIcon(iconName)}
                      className={clsx(
                        'flex h-12 items-center justify-center rounded-2xl transition-all active:scale-95',
                        selected
                          ? clsx(colorOpt.badgeClass, 'ring-2 ring-slate-900/20 dark:ring-white/30')
                          : 'liquid-glass-card text-slate-500 dark:text-slate-400'
                      )}
                    >
                      <Icon name={iconName} size={20} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Warna Aksen
              </span>
              <div className="flex items-center gap-3">
                {PROFILE_COLORS.map((c) => {
                  const selected = color === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setColor(c.id)}
                      aria-label={c.label}
                      className={clsx(
                        'flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-90',
                        c.dotClass,
                        selected && 'ring-2 ring-slate-900 ring-offset-2 ring-offset-white dark:ring-white dark:ring-offset-slate-900 scale-110'
                      )}
                    >
                      {selected && <Check size={14} className="text-white" strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="profile-currency-select"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Mata Uang Default
              </label>
              <div className="relative">
                <select
                  id="profile-currency-select"
                  value={currencyCode}
                  onChange={(e) => setCurrencyCode(e.target.value)}
                  className="liquid-glass-button w-full appearance-none rounded-2xl py-3 pl-4 pr-10 text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-slate-900/15 dark:text-slate-50 dark:focus:ring-white/20"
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
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="btn btn-secondary flex-1 rounded-2xl text-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn btn-primary flex-1 rounded-2xl text-sm"
              >
                Simpan
              </button>
            </div>
          </form>
        )}

        {mode === 'confirm-delete' && targetProfile && (
          <div className="space-y-5">
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-rose-50/80 p-5 text-center dark:bg-rose-950/40">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
                <AlertTriangle size={24} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  Hapus profil &ldquo;{targetProfile.name}&rdquo;?
                </p>
                <p className="text-xs font-medium leading-relaxed text-slate-600 dark:text-slate-300">
                  Semua transaksi dan pengaturan di profil ini akan dihapus permanen dan tidak dapat dikembalikan.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setTargetProfile(null);
                  setMode('list');
                }}
                className="btn btn-secondary flex-1 rounded-2xl text-sm"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="btn flex-1 rounded-2xl bg-rose-600 text-sm text-white hover:bg-rose-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
