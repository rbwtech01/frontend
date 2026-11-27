import type { MonthlyBudget } from "@/lib/types/budget";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiResponse<T> = {
  message?: string;
  data?: T;
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is missing from .env.local");
  }

  const response = await fetch(`${API_URL}/budgets${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    },
    cache: "no-store"
  });

  const text = await response.text();
  let result: ApiResponse<T>;
  try {
    result = text ? JSON.parse(text) as ApiResponse<T> : {};
  } catch {
    throw new Error("The backend returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(result.message || `Request failed (${response.status})`);
  }

  if (result.data === undefined) {
    throw new Error("The backend returned an unexpected response.");
  }

  return result.data;
}

export const budgetApi = {
  get: (month: string) =>
    request<MonthlyBudget>(`?month=${encodeURIComponent(month)}`),

  save: (budget: MonthlyBudget) =>
    request<MonthlyBudget>(`/${encodeURIComponent(budget.month)}`, {
      method: "PUT",
      body: JSON.stringify({
        monthlyLimit: budget.monthlyLimit,
        categoryLimits: budget.categoryLimits
      })
    }),

  remove: (month: string) =>
    request<{ month: string }>(`/${encodeURIComponent(month)}`, {
      method: "DELETE"
    })
};
