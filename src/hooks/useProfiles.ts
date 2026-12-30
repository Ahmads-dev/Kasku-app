'use client';

import { useState, useEffect, useCallback } from 'react';
import { Profile, ProfileColorId } from '@/types';
import {
  ACTIVE_PROFILE_STORAGE_KEY,
  PROFILES_STORAGE_KEY,
  PROFILE_CHANGE_EVENT,
  ensureProfilesInitialized,
  getTransactionsStorageKey,
  notifyProfileChange,
} from '@/lib/profileStorage';
import { CURRENCY_STORAGE_KEY, DEFAULT_CURRENCY_CODE } from '@/utils/formatCurrency';

export interface CreateProfileInput {
  name: string;
  icon: string;
  color: ProfileColorId;
  currencyCode?: string;
}

export interface UpdateProfileInput {
  name?: string;
  icon?: string;
  color?: ProfileColorId;
  currencyCode?: string;
}

export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>('pribadi');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const syncFromStorage = () => {
      const { profiles: nextProfiles, activeProfileId: nextActiveId } =
        ensureProfilesInitialized();
      setProfiles(nextProfiles);
      setActiveProfileId(nextActiveId);
      setIsMounted(true);
    };

    syncFromStorage();

    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === PROFILES_STORAGE_KEY ||
        e.key === ACTIVE_PROFILE_STORAGE_KEY
      ) {
        syncFromStorage();
      }
    };

    window.addEventListener(PROFILE_CHANGE_EVENT, syncFromStorage);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(PROFILE_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? null;

  const switchProfile = useCallback((profileId: string) => {
    const { profiles: current } = ensureProfilesInitialized();
    const target = current.find((p) => p.id === profileId);
    if (!target) return;

    localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, target.id);
    localStorage.setItem(CURRENCY_STORAGE_KEY, target.currencyCode);
    setActiveProfileId(target.id);
    notifyProfileChange();
  }, []);

  const createProfile = useCallback(
    (input: CreateProfileInput): Profile | null => {
      const trimmedName = input.name.trim();
      if (!trimmedName) return null;

      const { profiles: current } = ensureProfilesInitialized();
      const newProfile: Profile = {
        id: `prof_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`,
        name: trimmedName,
        icon: input.icon || 'User',
        color: input.color || 'indigo',
        currencyCode: input.currencyCode || DEFAULT_CURRENCY_CODE,
        createdAt: Date.now(),
      };

      const nextProfiles = [...current, newProfile];
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(nextProfiles));
      localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, newProfile.id);
      localStorage.setItem(CURRENCY_STORAGE_KEY, newProfile.currencyCode);

      setProfiles(nextProfiles);
      setActiveProfileId(newProfile.id);
      notifyProfileChange();
      return newProfile;
    },
    []
  );

  const updateProfile = useCallback(
    (profileId: string, updates: UpdateProfileInput) => {
      const { profiles: current, activeProfileId: currentActiveId } =
        ensureProfilesInitialized();
      const nextProfiles = current.map((p) => {
        if (p.id !== profileId) return p;
        return {
          ...p,
          ...updates,
          name: updates.name !== undefined ? updates.name.trim() || p.name : p.name,
        };
      });

      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(nextProfiles));
      if (profileId === currentActiveId && updates.currencyCode) {
        localStorage.setItem(CURRENCY_STORAGE_KEY, updates.currencyCode);
      }

      setProfiles(nextProfiles);
      notifyProfileChange();
    },
    []
  );

  const deleteProfile = useCallback((profileId: string): boolean => {
    const { profiles: current, activeProfileId: currentActiveId } =
      ensureProfilesInitialized();
    if (current.length <= 1) return false;

    const nextProfiles = current.filter((p) => p.id !== profileId);
    if (nextProfiles.length === current.length) return false;

    localStorage.removeItem(getTransactionsStorageKey(profileId));
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(nextProfiles));

    let nextActiveId = currentActiveId;
    if (currentActiveId === profileId) {
      nextActiveId = nextProfiles[0].id;
      localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, nextActiveId);
      localStorage.setItem(CURRENCY_STORAGE_KEY, nextProfiles[0].currencyCode);
    }

    setProfiles(nextProfiles);
    setActiveProfileId(nextActiveId);
    notifyProfileChange();
    return true;
  }, []);

  return {
    profiles,
    activeProfile,
    activeProfileId,
    isMounted,
    switchProfile,
    createProfile,
    updateProfile,
    deleteProfile,
  };
}
