'use client';

import type { VendorProfile } from '@/types';

export interface VendorWithUser extends VendorProfile {
  user?: {
    id: string;
    name: string | null;
    email: string;
    avatar: string | null;
    phone?: string | null;
  };
  _count?: {
    products: number;
    reviews: number;
    withdrawals: number;
  };
}

export interface VendorAnalytics {
  overview: {
    totalProducts: number;
    totalSales: number;
    totalRevenue: number;
    completedRevenue: number;
    vendorEarnings: number;
    commissionRate: number;
    totalOrders: number;
    activeProducts: number;
  };
  topProducts: Array<{
    productId: string;
    name: string;
    sold: number;
    revenue: number;
  }>;
  monthlyEarnings: Array<{
    month: string;
    earnings: number;
    orders: number;
  }>;
  ordersByStatus: Record<string, number>;
}

export interface VendorEarnings {
  totalEarnings: number;
  totalWithdrawn: number;
  totalPending: number;
  available: number;
  balance: number;
  commissionRate: number;
}

export interface VendorWithdrawal {
  id: string;
  vendorId: string;
  amount: number;
  method: string;
  accountInfo: string;
  status: string;
  processedAt: string | null;
  notes: string | null;
  transactionRef: string | null;
  createdAt: string;
  vendor?: {
    storeName: string;
  };
}

export type VendorTab = 'all' | 'commissions' | 'payouts' | 'analytics';

export const VENDOR_STATUS_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'verified', label: 'Verified' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'rejected', label: 'Rejected' },
] as const;

export const WITHDRAWAL_METHODS = [
  { value: 'bank', label: 'Bank Transfer' },
  { value: 'bkash', label: 'bKash' },
  { value: 'nagad', label: 'Nagad' },
  { value: 'rocket', label: 'Rocket' },
] as const;

export const COMMISSION_TIERS = [
  { minSales: 0, maxSales: 50000, rate: 10, label: 'Starter' },
  { minSales: 50001, maxSales: 200000, rate: 8, label: 'Growth' },
  { minSales: 200001, maxSales: 500000, rate: 6, label: 'Professional' },
  { minSales: 500001, maxSales: Infinity, rate: 5, label: 'Enterprise' },
] as const;
