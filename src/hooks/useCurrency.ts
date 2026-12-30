'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  CURRENCIES,
  DEFAULT_CURRENCY_CODE,
  CURRENCY_STORAGE_KEY,
  formatCurrency,
  getCurrencyOption,
  getCurrencySymbol,
  type CurrencyOption,
} from '@/utils/formatCurrency';
import {
  ACTIVE_PROFILE_STORAGE_KEY,
  PROFILES_STORAGE_KEY,
  PROFILE_CHANGE_EVENT,
  ensureProfilesInitialized,
  notifyProfileChange,
} from '@/lib/profileStorage';

export { formatCurrency, getCurrencySymbol };

const CURRENCY_CHANGE_EVENT = 'kasku_currency_change';

export interface UseCurrencyReturn {
  currencyCode: string;
  currencyOption: CurrencyOption;
  setCurrencyCode: (code: string) => void;
  fmt: (amount: number) => string;
  symbol: string;
}

export function useCurrency(): UseCurrencyReturn {
  const [currencyCode, setCurrencyCodeState] = useState<string>(DEFAULT_CURRENCY_CODE);

  useEffect(() => {
    const syncFromStorage = () => {
      const { profiles, activeProfileId } = ensureProfilesInitialized();
      const active = profiles.find((p) => p.id === activeProfileId);
      const code = active?.currencyCode;
      if (code && CURRENCIES.some((c) => c.code === code)) {
        setCurrencyCodeState(code);
        localStorage.setItem(CURRENCY_STORAGE_KEY, code);
      } else {
        setCurrencyCodeState(DEFAULT_CURRENCY_CODE);
      }
    };

    syncFromStorage();

    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === CURRENCY_STORAGE_KEY ||
        e.key === PROFILES_STORAGE_KEY ||
        e.key === ACTIVE_PROFILE_STORAGE_KEY
      ) {
        syncFromStorage();
      }
    };

    window.addEventListener(CURRENCY_CHANGE_EVENT, syncFromStorage);
    window.addEventListener(PROFILE_CHANGE_EVENT, syncFromStorage);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(CURRENCY_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener(PROFILE_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setCurrencyCode = useCallback((code: string) => {
    if (!CURRENCIES.some((c) => c.code === code)) return;

    const { profiles, activeProfileId } = ensureProfilesInitialized();
    const nextProfiles = profiles.map((p) =>
      p.id === activeProfileId ? { ...p, currencyCode: code } : p
    );

    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(nextProfiles));
    localStorage.setItem(CURRENCY_STORAGE_KEY, code);
    setCurrencyCodeState(code);
    window.dispatchEvent(new Event(CURRENCY_CHANGE_EVENT));
    notifyProfileChange();
  }, []);

  const currencyOption = getCurrencyOption(currencyCode);

  const fmt = useCallback(
    (amount: number) => formatCurrency(amount, currencyCode),
    [currencyCode]
  );

  const symbol = currencyOption.symbol;

  return { currencyCode, currencyOption, setCurrencyCode, fmt, symbol };
}
