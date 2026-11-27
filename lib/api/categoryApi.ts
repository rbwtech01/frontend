import type { Category } from "@/lib/types/category";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ApiResponse<T> = {
  message?: string;
  data?: T;
};

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is missing from .env.local");
  }

  const response = await fetch(`${API_URL}/categories${path}`, {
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

export const categoryApi = {
  getAll: () => request<Category[]>(""),

  create: (name: string) =>
    request<Category>("", {
      method: "POST",
      body: JSON.stringify({ name })
    }),

  update: (id: string, name: string) =>
    request<Category>(`/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name })
    }),

  remove: (id: string) =>
    request<unknown>(`/${id}`, { method: "DELETE" })
};
