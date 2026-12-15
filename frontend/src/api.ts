import type { AccountDetails, Address, Product } from "./types";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}/api${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(body?.error ?? `La requête a échoué (${response.status}).`);
  }
  return response.json() as Promise<T>;
}

export interface ProductFilters {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
}

export function getProducts(filters: ProductFilters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  return request<Product[]>(`/products${params.size ? `?${params}` : ""}`);
}

export function getCategories() {
  return request<string[]>("/categories");
}

export function placeOrder(items: { productId: string; quantity: number }[], address: Address) {
  return request<{ id: string; totalPrice: number }>("/orders", {
    method: "POST",
    body: JSON.stringify({ items, address }),
  });
}

export function login(email: string, password: string) {
  return request<{ user: { id: string; firstname: string; lastname: string; email: string } }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logout() {
  return request<{ message: string }>("/auth/logout", { method: "POST" });
}

export function getAccount() {
  return request<AccountDetails>("/account");
}

export function register(firstname: string, lastname: string, email: string, password: string) {
  return request<{ user: { id: string; firstname: string; lastname: string; email: string } }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ firstname, lastname, email, password }),
  });
}
