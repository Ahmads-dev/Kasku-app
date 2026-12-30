'use client';

import { useState, useEffect, useCallback } from 'react';
import { Transaction } from '@/types';
import {
  ACTIVE_PROFILE_STORAGE_KEY,
  PROFILE_CHANGE_EVENT,
  ensureProfilesInitialized,
  getTransactionsStorageKey,
} from '@/lib/profileStorage';

const TRANSACTIONS_CHANGE_EVENT = 'kasku_transactions_change';

function loadProfileTransactions(profileId: string): Transaction[] {
  const saved = localStorage.getItem(getTransactionsStorageKey(profileId));
  if (!saved) return [];
  try {
    const parsed: Transaction[] = JSON.parse(saved);
    const today = new Date().toLocaleDateString('en-CA');
    return parsed.filter((t) => t.date <= today);
  } catch (e) {
    console.error('Failed to parse transactions', e);
    return [];
  }
}

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>('pribadi');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const syncFromStorage = () => {
      const { activeProfileId: currentId } = ensureProfilesInitialized();
      setActiveProfileId(currentId);
      setTransactions(loadProfileTransactions(currentId));
      setIsMounted(true);
    };

    syncFromStorage();

    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === ACTIVE_PROFILE_STORAGE_KEY ||
        e.key?.startsWith('kasku_transactions_v1_')
      ) {
        syncFromStorage();
      }
    };

    window.addEventListener(PROFILE_CHANGE_EVENT, syncFromStorage);
    window.addEventListener(TRANSACTIONS_CHANGE_EVENT, syncFromStorage);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(PROFILE_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener(TRANSACTIONS_CHANGE_EVENT, syncFromStorage);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const commitTransactions = useCallback(
    (updater: (prev: Transaction[]) => Transaction[]) => {
      const { activeProfileId: currentId } = ensureProfilesInitialized();
      setTransactions((prev) => {
        const base = currentId === activeProfileId ? prev : loadProfileTransactions(currentId);
        const next = updater(base);
        localStorage.setItem(getTransactionsStorageKey(currentId), JSON.stringify(next));
        return next;
      });
      window.dispatchEvent(new Event(TRANSACTIONS_CHANGE_EVENT));
    },
    [activeProfileId]
  );

  const addTransaction = useCallback(
    (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
      const newTransaction: Transaction = {
        ...transaction,
        id: Math.random().toString(36).substring(2, 9),
        createdAt: Date.now(),
      };
      commitTransactions((prev) => [newTransaction, ...prev]);
    },
    [commitTransactions]
  );

  const updateTransaction = useCallback(
    (id: string, updated: Partial<Transaction>) => {
      commitTransactions((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updated } : t))
      );
    },
    [commitTransactions]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      commitTransactions((prev) => prev.filter((t) => t.id !== id));
    },
    [commitTransactions]
  );

  const resetData = useCallback(() => {
    commitTransactions(() => []);
  }, [commitTransactions]);

  const importData = useCallback(
    (data: Transaction[]) => {
      commitTransactions(() => data);
    },
    [commitTransactions]
  );

  const mergeTransactions = useCallback(
    (items: Omit<Transaction, 'id' | 'createdAt'>[]) => {
      const baseTime = Date.now();
      const mapped: Transaction[] = items.map((item, idx) => ({
        ...item,
        id: `${Math.random().toString(36).substring(2, 9)}${idx}`,
        createdAt: baseTime + idx,
      }));
      commitTransactions((prev) => [...mapped, ...prev]);
    },
    [commitTransactions]
  );

  return {
    transactions,
    activeProfileId,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    resetData,
    importData,
    mergeTransactions,
    isMounted,
  };
};
