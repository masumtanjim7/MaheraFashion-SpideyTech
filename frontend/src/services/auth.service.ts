import { api } from "@/lib/api";
import type { Address, ApiResponse, Order, Product, User } from "@/types";

export const registerApi = (body: { name: string; email: string; password: string; phone?: string }) =>
  api<ApiResponse<{ email: string; devOtp?: string }>>("/auth/register", { method: "POST", body });

export const verifyOtpApi = (body: { email: string; otp: string }) =>
  api<ApiResponse<User>>("/auth/verify-otp", { method: "POST", body });

export const resendOtpApi = (body: { email: string; purpose?: "verify" | "reset" }) =>
  api<ApiResponse<{ email: string; devOtp?: string }>>("/auth/resend-otp", { method: "POST", body });

export const loginApi = (body: { email: string; password: string }) =>
  api<ApiResponse<User>>("/auth/login", { method: "POST", body });

export const adminLoginApi = (body: { email: string; password: string }) =>
  api<ApiResponse<User>>("/auth/admin/login", { method: "POST", body });

export const logoutApi = () => api<ApiResponse<null>>("/auth/logout", { method: "POST" });

export const getMeApi = () => api<ApiResponse<User>>("/auth/me");

export const forgotPasswordApi = (email: string) =>
  api<ApiResponse<{ email: string; devOtp?: string }>>("/auth/forgot-password", {
    method: "POST",
    body: { email },
  });

export const resetPasswordApi = (body: { email: string; otp: string; newPassword: string }) =>
  api<ApiResponse<null>>("/auth/reset-password", { method: "POST", body });

// Customer Account
export const updateMyProfileApi = (body: { name: string; phone?: string }) =>
  api<ApiResponse<User>>("/users/me/profile", { method: "PATCH", body });

export const addAddressApi = (body: Omit<Address, "_id">) =>
  api<ApiResponse<Address[]>>("/users/me/addresses", { method: "POST", body });

export const deleteAddressApi = (addressId: string) =>
  api<ApiResponse<Address[]>>(`/users/me/addresses/${addressId}`, { method: "DELETE" });

export const setDefaultAddressApi = (addressId: string) =>
  api<ApiResponse<Address[]>>(`/users/me/addresses/${addressId}/default`, { method: "PATCH" });

export const getMyOrdersApi = () => api<ApiResponse<Order[]>>("/orders/my");

export const trackOrderApi = (body: { orderNumber: string; phone: string }) =>
  api<ApiResponse<Order>>("/orders/track", { method: "POST", body });

// Wishlist
export const getMyWishlistApi = () => api<ApiResponse<Product[]>>("/users/me/wishlist");

export const toggleWishlistApi = (productId: string) =>
  api<ApiResponse<{ added: boolean; ids: string[] }>>("/users/me/wishlist/toggle", {
    method: "POST",
    body: { productId },
  });

export const syncWishlistApi = (productIds: string[]) =>
  api<ApiResponse<{ ids: string[] }>>("/users/me/wishlist/sync", {
    method: "POST",
    body: { productIds },
  });
