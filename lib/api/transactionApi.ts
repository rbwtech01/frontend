import type { Transaction, TransactionPayload } from "@/lib/data";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiEnvelope<T> = { success?: boolean; message?: string; data?: T } | T;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is missing from .env.local");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    },
    cache: "no-store"
  });

  const text = await response.text();
  let result: any = null;
  try {
    result = text ? JSON.parse(text) : null;
  } catch {
    throw new Error("The backend returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(result?.message || `Request failed (${response.status})`);
  }

  // Supports the { success, data } response format used by the Express API,
  // as well as endpoints that return the data directly.
  return (result && typeof result === "object" && "data" in result
    ? result.data
    : result) as T;
}

export const transactionApi = {
  getAll: () => request<Transaction[]>("/transactions"),

  getById: (id: string) =>
    request<Transaction>(`/transactions/${id}`),

  create: (payload: TransactionPayload) =>
    request<Transaction>("/transactions", {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  update: (id: string, payload: Partial<TransactionPayload>) =>
    request<Transaction>(`/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    }),

  remove: (id: string) =>
    request<unknown>(`/transactions/${id}`, { method: "DELETE" })
};
