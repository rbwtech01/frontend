"use client";

import { useCallback, useEffect, useState } from "react";
import { transactionApi } from "@/lib/api/transactionApi";
import type {
  Transaction,
  TransactionPayload
} from "@/lib/types/transaction";

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await transactionApi.getAll();
      setTransactions(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load transactions"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const addTransaction = async (data: TransactionPayload) => {
    const created = await transactionApi.create(data);
    setTransactions(prev => [created, ...prev]);
    return created;
  };

  const editTransaction = async (
    id: string,
    data: TransactionPayload
  ) => {
    const updated = await transactionApi.update(id, data);

    setTransactions(prev =>
      prev.map(item => item._id === id ? updated : item)
    );

    return updated;
  };

  const removeTransaction = async (id: string) => {
    await transactionApi.remove(id);

    setTransactions(prev =>
      prev.filter(item => item._id !== id)
    );
  };

  return {
    transactions,
    loading,
    error,
    fetchTransactions,
    addTransaction,
    editTransaction,
    removeTransaction
  };
}