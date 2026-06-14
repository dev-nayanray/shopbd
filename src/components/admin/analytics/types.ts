export interface RevenueDataPoint {
  period: string;
  revenue: number;
  orders: number;
  previousRevenue?: number;
}

export interface RevenueByCategory {
  category: string;
  revenue: number;
  percentage: number;
}

export interface RevenueByPayment {
  method: string;
  revenue: number;
  count: number;
}

export interface BestSeller {
  id: string;
  name: string;
  category: string;
  sold: number;
  revenue: number;
  stock: number;
}

export interface MostViewedProduct {
  id: string;
  name: string;
  views: number;
  conversionRate: number;
}

export interface CustomerStats {
  newCustomers: number;
  returningCustomers: number;
  averageLifetimeValue: number;
  acquisitionChannels: Array<{ channel: string; count: number; percentage: number }>;
  topCustomers: Array<{ id: string; name: string; email: string; totalSpent: number; orders: number }>;
}

export interface VendorPerformance {
  id: string;
  storeName: string;
  totalSales: number;
  totalRevenue: number;
  commissionEarned: number;
  rating: number;
  productsCount: number;
}

export interface CustomReport {
  id: string;
  name: string;
  metrics: string[];
  dimensions: string[];
  filters: string[];
  dateRange: { from: string; to: string };
  createdAt: string;
}

export interface KPIData {
  revenue: number;
  revenueChange: number;
  orders: number;
  ordersChange: number;
  avgOrderValue: number;
  aovChange: number;
  conversionRate: number;
  conversionChange: number;
  visitors: number;
  visitorsChange: number;
  bounceRate: number;
  bounceChange: number;
}

export type AnalyticsTab = 'dashboard' | 'revenue' | 'products' | 'customers' | 'vendors' | 'custom';
