import { api } from "@/lib/api";
import type { ApiResponse, Category } from "@/types";

export const getCategories = () => api<ApiResponse<Category[]>>("/categories");
