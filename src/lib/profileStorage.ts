import { Profile } from '@/types';
import {
  CURRENCIES,
  CURRENCY_STORAGE_KEY,
  DEFAULT_CURRENCY_CODE,
} from '@/utils/formatCurrency';

export const PROFILES_STORAGE_KEY = 'kasku_profiles';
export const ACTIVE_PROFILE_STORAGE_KEY = 'kasku_active_profile_id';
export const LEGACY_TRANSACTIONS_KEY = 'kasku_transactions_v1';
export const PROFILE_CHANGE_EVENT = 'kasku_profile_change';

export function getTransactionsStorageKey(profileId: string): string {
  return `${LEGACY_TRANSACTIONS_KEY}_${profileId}`;
}

function getValidCurrencyCode(code: string | null): string {
  if (code && CURRENCIES.some((c) => c.code === code)) {
    return code;
  }
  return DEFAULT_CURRENCY_CODE;
}

/**
 * Ensures `kasku_profiles` and `kasku_active_profile_id` exist in localStorage.
 * Automatically migrates legacy `kasku_transactions_v1` and `kasku_currency`
 * into the default "Pribadi" profile on first load after upgrade.
 */
export function ensureProfilesInitialized(): {
  profiles: Profile[];
  activeProfileId: string;
} {
  const rawProfiles = localStorage.getItem(PROFILES_STORAGE_KEY);
  if (rawProfiles) {
    try {
      const parsed: unknown = JSON.parse(rawProfiles);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const profiles = parsed as Profile[];
        const savedActiveId = localStorage.getItem(ACTIVE_PROFILE_STORAGE_KEY);
        const activeProfileId =
          savedActiveId && profiles.some((p) => p.id === savedActiveId)
            ? savedActiveId
            : profiles[0].id;

        if (savedActiveId !== activeProfileId) {
          localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, activeProfileId);
        }

        return { profiles, activeProfileId };
      }
    } catch (e) {
      console.error('Failed to parse profiles', e);
    }
  }

  const legacyCurrency = getValidCurrencyCode(
    localStorage.getItem(CURRENCY_STORAGE_KEY)
  );
  const defaultProfile: Profile = {
    id: 'pribadi',
    name: 'Pribadi',
    icon: 'User',
    color: 'indigo',
    currencyCode: legacyCurrency,
    createdAt: Date.now(),
  };

  const targetTxKey = getTransactionsStorageKey(defaultProfile.id);
  const legacyTx = localStorage.getItem(LEGACY_TRANSACTIONS_KEY);
  if (legacyTx && !localStorage.getItem(targetTxKey)) {
    localStorage.setItem(targetTxKey, legacyTx);
  }

  const profiles = [defaultProfile];
  localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  localStorage.setItem(ACTIVE_PROFILE_STORAGE_KEY, defaultProfile.id);

  return { profiles, activeProfileId: defaultProfile.id };
}

export function notifyProfileChange(): void {
  window.dispatchEvent(new Event(PROFILE_CHANGE_EVENT));
}
