export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: Pagination;
}

export interface Image {
  url: string;
  publicId: string | null;
}

export interface UploadedImage extends Image {
  width?: number;
  height?: number;
  originalSize?: number;
  optimizedSize?: number;
  savedPercent?: number;
}

export interface Address {
  _id: string;
  label?: string;
  fullName: string;
  phone: string;
  division?: string;
  district?: string;
  area?: string;
  addressLine: string;
  isDefault?: boolean;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: "user" | "admin";
  avatar?: Image | null;
  isVerified: boolean;
  isBlocked?: boolean;
  addresses?: Address[];
  wishlist?: string[];
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: Image | null;
  isActive?: boolean;
  productCount?: number;
}

export interface SizeChartRow {
  size: string;
  length: string;
  weight: string;
  chest?: string;
}

export interface SizeChart {
  enabled: boolean;
  unit: string;
  note?: string;
  rows: SizeChartRow[];
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: Pick<Category, "_id" | "name" | "slug">;
  brand: string;
  price: number;
  discountPrice: number | null;
  images: Image[];
  sizes: string[];
  sizeChart?: SizeChart;
  colors: string[];
  fabric?: string;
  stock: number;
  sku?: string;
  tags: string[];
  isFeatured: boolean;
  isActive?: boolean;
  ratings: { average: number; count: number };
  sold: number;
  createdAt: string;
}

export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type CourierProvider = "" | "steadfast" | "pathao" | "sundarban" | "redx" | "own";

export interface CourierInfo {
  provider: CourierProvider;
  consignmentId?: string;
  trackingCode?: string;
  note?: string;
}

export interface OrderItem {
  product: string;
  name: string;
  image?: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: Pick<User, "_id" | "name" | "email" | "phone"> | null;
  items: OrderItem[];
  shippingAddress: {
    fullName: string;
    phone: string;
    division?: string;
    district?: string;
    area?: string;
    addressLine: string;
  };
  paymentMethod: "cod" | "bkash" | "nagad" | "card";
  paymentStatus: PaymentStatus;
  paymentProof?: {
    senderNumber?: string;
    transactionId?: string;
    screenshot?: Image | null;
  };
  orderStatus: OrderStatus;
  courier?: CourierInfo;
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  note?: string;
  createdAt: string;
}

export interface SiteSettings {
  _id?: string;
  storeName: string;
  tagline: string;
  announcement: string;
  logo?: Image | null;
  hero: {
    eyebrow: string;
    title: string;
    highlight: string;
    subtitle: string;
    primaryCtaText: string;
    primaryCtaLink: string;
    secondaryCtaText: string;
    secondaryCtaLink: string;
    image?: Image | null;
  };
  promo: {
    isActive: boolean;
    eyebrow: string;
    title: string;
    highlight: string;
    subtitle: string;
    buttonText: string;
    buttonLink: string;
  };
  shipping: {
    insideDhaka: number;
    outsideDhaka: number;
    freeShippingThreshold: number;
  };
  payment?: {
    bkashNumber: string;
    bkashType: string;
    bkashNote: string;
    nagadNumber: string;
    nagadType: string;
    nagadNote: string;
  };
  contact: {
    phone: string;
    whatsapp: string;
    whatsappEnabled?: boolean;
    whatsappMessage?: string;
    email: string;
    address: string;
    facebook: string;
    instagram: string;
  };
  about?: {
    eyebrow: string;
    title: string;
    story: string;
    mission: string;
    image?: Image | null;
  };
}

export interface SalesPoint {
  date: string;
  label: string;
  revenue: number;
  orders: number;
}

export interface DashboardStats {
  counts: {
    totalProducts: number;
    activeProducts: number;
    lowStockCount: number;
    totalCategories: number;
    totalUsers: number;
    totalOrders: number;
    pendingOrders: number;
    totalRevenue: number;
  };
  analytics: {
    days: number;
    periodRevenue: number;
    periodOrders: number;
    avgOrderValue: number;
    salesChart: SalesPoint[];
  };
  recentOrders: Order[];
  lowStockProducts: Product[];
  topSellingProducts: Product[];
}

export type ProductSort = "newest" | "price_asc" | "price_desc" | "popular" | "rating";

export interface ProductQuery {
  category?: string;
  featured?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}
