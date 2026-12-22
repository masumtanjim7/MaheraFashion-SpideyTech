import { api } from "@/lib/api";
import type {
  ApiResponse,
  Category,
  CourierInfo,
  DashboardStats,
  Image,
  Order,
  OrderStatus,
  PaginatedResponse,
  PaymentStatus,
  Product,
  SiteSettings,
  SizeChart,
  UploadedImage,
  User,
} from "@/types";

// ---------- Dashboard ----------
export const getDashboardStats = (days: 7 | 30 = 7) =>
  api<ApiResponse<DashboardStats>>(`/admin/stats?days=${days}`);

// ---------- Upload (with Optimizer -> Cloudinary) ----------
export type ImagePreset = "product" | "category" | "banner" | "avatar";

export const uploadSingleImage = (file: File, folder = "products", preset: ImagePreset = "product") => {
  const fd = new FormData();
  fd.append("image", file);
  fd.append("folder", folder);
  fd.append("preset", preset);
  return api<ApiResponse<UploadedImage>>("/upload/single", { method: "POST", body: fd });
};

export const deleteUploadedImage = (publicId: string) =>
  api<ApiResponse<null>>("/upload", { method: "DELETE", body: { publicId } });

// ---------- Categories ----------
export const getAdminCategories = () =>
  api<ApiResponse<Category[]>>("/categories?includeInactive=true");

export interface CategoryPayload {
  name: string;
  description?: string;
  image?: Image | null;
  isActive?: boolean;
}

export const createCategory = (payload: CategoryPayload) =>
  api<ApiResponse<Category>>("/categories", { method: "POST", body: payload });

export const updateCategory = (id: string, payload: Partial<CategoryPayload>) =>
  api<ApiResponse<Category>>(`/categories/${id}`, { method: "PUT", body: payload });

export const deleteCategory = (id: string) =>
  api<ApiResponse<null>>(`/categories/${id}`, { method: "DELETE" });

// ---------- Products ----------
export const getAdminProducts = (params: { search?: string; category?: string; page?: number; limit?: number } = {}) => {
  const sp = new URLSearchParams({ includeInactive: "true" });
  if (params.search) sp.set("search", params.search);
  if (params.category) sp.set("category", params.category);
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  return api<PaginatedResponse<Product>>(`/products?${sp.toString()}`);
};

export interface ProductPayload {
  name: string;
  description: string;
  category: string;
  brand?: string;
  price: number;
  discountPrice?: number | null;
  images: Image[];
  sizes: string[];
  sizeChart?: SizeChart;
  colors: string[];
  fabric?: string;
  stock: number;
  sku?: string;
  tags: string[];
  isFeatured: boolean;
  isActive: boolean;
}

export const createProduct = (payload: ProductPayload) =>
  api<ApiResponse<Product>>("/products", { method: "POST", body: payload });

export const updateProduct = (id: string, payload: Partial<ProductPayload>) =>
  api<ApiResponse<Product>>(`/products/${id}`, { method: "PUT", body: payload });

export const deleteProduct = (id: string) =>
  api<ApiResponse<null>>(`/products/${id}`, { method: "DELETE" });

// ---------- Orders ----------
export const getAdminOrders = (params: { status?: string; search?: string } = {}) => {
  const sp = new URLSearchParams();
  if (params.status) sp.set("status", params.status);
  if (params.search) sp.set("search", params.search);
  const q = sp.toString();
  return api<ApiResponse<Order[]>>(`/orders${q ? `?${q}` : ""}`);
};

export const getAdminOrderById = (id: string) => api<ApiResponse<Order>>(`/orders/${id}`);

export const updateOrder = (
  id: string,
  payload: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus; note?: string; courier?: CourierInfo }
) => api<ApiResponse<Order>>(`/orders/${id}`, { method: "PATCH", body: payload });

export const deleteOrder = (id: string) =>
  api<ApiResponse<null>>(`/orders/${id}`, { method: "DELETE" });

// ---------- Users ----------
export const getAdminUsers = (params: { search?: string; role?: string } = {}) => {
  const sp = new URLSearchParams();
  if (params.search) sp.set("search", params.search);
  if (params.role) sp.set("role", params.role);
  const q = sp.toString();
  return api<ApiResponse<User[]>>(`/users${q ? `?${q}` : ""}`);
};

export const updateUser = (
  id: string,
  payload: { role?: "user" | "admin"; isBlocked?: boolean; isVerified?: boolean }
) => api<ApiResponse<User>>(`/users/${id}`, { method: "PATCH", body: payload });

// ---------- Site Settings ----------
export const getSiteSettings = () => api<ApiResponse<SiteSettings>>("/settings");

export const updateSiteSettings = (payload: Partial<SiteSettings>) =>
  api<ApiResponse<SiteSettings>>("/settings", { method: "PUT", body: payload });
