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
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (saved && CURRENCIES.some((c) => c.code === saved)) {
        setCurrencyCodeState(saved);
      } else {
        setCurrencyCodeState(DEFAULT_CURRENCY_CODE);
      }
    };

    syncFromStorage();

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CURRENCY_STORAGE_KEY) {
        syncFromStorage();
      }
    };

    window.addEventListener(CURRENCY_CHANGE_EVENT, syncFromStorage);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(CURRENCY_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setCurrencyCode = useCallback((code: string) => {
    if (!CURRENCIES.some((c) => c.code === code)) return;
    setCurrencyCodeState(code);
    localStorage.setItem(CURRENCY_STORAGE_KEY, code);
    window.dispatchEvent(new Event(CURRENCY_CHANGE_EVENT));
  }, []);

  const currencyOption = getCurrencyOption(currencyCode);

  const fmt = useCallback(
    (amount: number) => formatCurrency(amount, currencyCode),
    [currencyCode]
  );

  const symbol = currencyOption.symbol;

  return { currencyCode, currencyOption, setCurrencyCode, fmt, symbol };
}
