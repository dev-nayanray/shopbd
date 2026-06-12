export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDesc: string | null;
  sku: string;
  price: number;
  comparePrice: number | null;
  images: string[];
  mainImage: string | null;
  stock: number;
  type: string;
  tags: string[];
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  categoryId: string | null;
  brandId: string | null;
  vendorId: string | null;
  variations: ProductVariation[];
  attributes: ProductAttribute[];
  reviews: Review[];
  category?: Category;
  brand?: Brand;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariation {
  id: string;
  sku: string;
  price: number;
  comparePrice: number | null;
  stock: number;
  attributes: Record<string, string>;
  image: string | null;
  isActive: boolean;
}

export interface ProductAttribute {
  id: string;
  name: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  _count?: { products: number };
  children?: Category[];
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  description: string | null;
  isActive: boolean;
  _count?: { products: number };
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title: string | null;
  comment: string;
  images: string[];
  isVerified: boolean;
  isApproved: boolean;
  helpfulCount: number;
  user?: { id: string; name: string | null; avatar: string | null };
  createdAt: string;
}

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  variationId: string | null;
  quantity: number;
  product: Product;
  variation: ProductVariation | null;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  product: Product;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  shippingMethod: string | null;
  trackingNumber: string | null;
  paymentMethod: string | null;
  paymentStatus: string;
  billingAddress: any;
  shippingAddress: any;
  couponCode: string | null;
  items: OrderItem[];
  statusHistory: OrderStatusHistory[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  variationId: string | null;
  productName: string;
  productSku: string;
  productImage: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  attributes: string | null;
}

export interface OrderStatusHistory {
  id: string;
  status: string;
  comment: string | null;
  updatedBy: string | null;
  createdAt: string;
}

export interface FlashDeal {
  id: string;
  productId: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  maxQuantity: number | null;
  soldQuantity: number;
  isActive: boolean;
  product: Product;
  discountedPrice: number;
}

export interface Coupon {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  isValid: boolean;
  discountAmount: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  featuredImage: string | null;
  tags: string[];
  status: string;
  viewCount: number;
  author?: { id: string; name: string | null };
  category?: { id: string; name: string };
  publishedAt: string | null;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
  avatar: string | null;
  phone: string | null;
  loyaltyPoints: number;
}

export interface Address {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  monthlySales: { month: string; revenue: number; orders: number }[];
  recentOrders: Order[];
  topProducts: { id: string; name: string; sold: number; revenue: number }[];
  ordersByStatus: { status: string; count: number }[];
}

export type ViewMode = 'home' | 'shop' | 'product' | 'cart' | 'checkout' | 'admin' | 'customer' | 'blog';

export interface StoreSettings {
  storeName: string;
  storeDescription: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  freeShippingThreshold: number;
}
