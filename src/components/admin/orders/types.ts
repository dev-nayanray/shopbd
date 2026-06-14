// ============ Order Types & Constants ============

export const ORDER_STATUSES = [
  'all',
  'pending',
  'processing',
  'confirmed',
  'shipped',
  'delivered',
  'cancelled',
  'refunded',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const FULFILLMENT_STATUSES: string[] = [
  'pending',
  'processing',
  'confirmed',
  'shipped',
  'delivered',
];

export const PAYMENT_STATUSES = [
  'all',
  'pending',
  'paid',
  'failed',
  'refunded',
  'partially_refunded',
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const STATUS_WORKFLOW: { key: string; label: string; icon: string }[] = [
  { key: 'pending', label: 'Pending', icon: 'Clock' },
  { key: 'processing', label: 'Processing', icon: 'Package' },
  { key: 'confirmed', label: 'Confirmed', icon: 'CheckCircle2' },
  { key: 'shipped', label: 'Shipped', icon: 'Truck' },
  { key: 'delivered', label: 'Delivered', icon: 'CheckCircle2' },
];

export const SORT_OPTIONS = [
  { value: 'createdAt_desc', label: 'Newest first' },
  { value: 'createdAt_asc', label: 'Oldest first' },
  { value: 'totalAmount_desc', label: 'Highest amount' },
  { value: 'totalAmount_asc', label: 'Lowest amount' },
] as const;

export interface AdminOrder {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: string | null;
  paymentStatus: string;
  trackingNumber: string | null;
  createdAt: string;
  user: { id: string; name: string | null; email: string; phone: string | null };
  items: Array<{
    productName: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    productImage: string | null;
  }>;
  _count: { items: number };
}

export interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  paymentMethod: string | null;
  paymentStatus: string;
  trackingNumber: string | null;
  shippingAddress: string;
  billingAddress: string;
  couponCode: string | null;
  customerNotes: string | null;
  adminNotes: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    productSku: string;
    productImage: string | null;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    attributes: string | null;
    product: { id: string; name: string; slug: string; mainImage: string | null } | null;
  }>;
  statusHistory: Array<{
    id: string;
    status: string;
    comment: string | null;
    createdAt: string;
  }>;
  user: { id: string; name: string | null; email: string; phone: string | null };
  shipment?: {
    id: string;
    provider: string | null;
    trackingNumber: string | null;
    status: string;
    estimatedDelivery: string | null;
  } | null;
  refund?: {
    id: string;
    amount: number;
    reason: string;
    status: string;
    processedAt: string | null;
  } | null;
}

export interface OrderAnalytics {
  totalOrders: number;
  pendingOrders: number;
  revenueToday: number;
  averageOrderValue: number;
  ordersByStatus: Array<{ status: string; count: number }>;
  dailyTrend: Array<{ date: string; orders: number; revenue: number }>;
}

export interface RefundRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  amount: number;
  reason: string;
  status: string;
  bankAccount: string | null;
  bankName: string | null;
  transactionId: string | null;
  processedAt: string | null;
  createdAt: string;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  reason: string;
  items: string;
  status: string;
  createdAt: string;
}
