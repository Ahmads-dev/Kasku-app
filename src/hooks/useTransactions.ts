'use client';

import { useState, useEffect } from 'react';
import { Transaction } from '@/types';

const STORAGE_KEY = 'kasku_transactions_v1';

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: Transaction[] = JSON.parse(saved);
        // Filter out any future-dated transactions (e.g. leftover test/dummy data)
        const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD local
        const clean = parsed.filter((t) => t.date <= today);
        setTransactions(clean);
      } catch (e) {
        console.error('Failed to parse transactions', e);
      }
    }
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    }
  }, [transactions, isMounted]);

  const addTransaction = (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: Date.now(),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
  };

  const updateTransaction = (id: string, updated: Partial<Transaction>) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updated } : t))
    );
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const resetData = () => {
    setTransactions([]);
  };

  const importData = (data: Transaction[]) => {
    setTransactions(data);
  };

  const mergeTransactions = (items: Omit<Transaction, 'id' | 'createdAt'>[]) => {
    const baseTime = Date.now();
    const mapped: Transaction[] = items.map((item, idx) => ({
      ...item,
      id: `${Math.random().toString(36).substring(2, 9)}${idx}`,
      createdAt: baseTime + idx,
    }));
    setTransactions((prev) => [...mapped, ...prev]);
  };

  return {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    resetData,
    importData,
    mergeTransactions,
    isMounted,
  };
};
