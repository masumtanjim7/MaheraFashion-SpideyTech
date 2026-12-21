import { api } from "@/lib/api";
import type { ApiResponse, PaginatedResponse, Product, ProductQuery } from "@/types";

const toQuery = (q: ProductQuery) => {
  const params = new URLSearchParams();
  Object.entries(q).forEach(([k, v]) => {
    if (v !== undefined && v !== "") params.set(k, String(v));
  });
  const s = params.toString();
  return s ? `?${s}` : "";
};

export const getProducts = (query: ProductQuery = {}) =>
  api<PaginatedResponse<Product>>(`/products${toQuery(query)}`);

export const getProductBySlug = (slug: string) =>
  api<ApiResponse<Product>>(`/products/${encodeURIComponent(slug)}`);
