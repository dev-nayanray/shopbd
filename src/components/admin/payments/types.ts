export interface PaymentTransaction {
  id: string;
  orderId: string | null;
  userId: string | null;
  amount: number;
  currency: string;
  method: string;
  status: string;
  gatewayRef: string | null;
  gatewayData: Record<string, unknown> | null;
  paymentDetails: Record<string, unknown> | null;
  refundAmount: number;
  refundReason: string | null;
  refundedAt: string | null;
  metadata: Record<string, unknown> | null;
  order?: {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface GatewayConfig {
  id: string;
  name: string;
  key: string;
  enabled: boolean;
  mode: 'sandbox' | 'live';
  apiKey: string;
  secretKey: string;
  extraConfig: Record<string, string>;
  lastTested: string | null;
  testStatus: 'success' | 'failed' | null;
}

export interface RefundRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  paymentId: string;
  amount: number;
  reason: string;
  method: string;
  status: string;
  gatewayRef: string | null;
  processedAt: string | null;
  createdAt: string;
}

export interface WebhookEndpoint {
  id: string;
  url: string;
  gateway: string;
  events: string[];
  enabled: boolean;
  lastDelivery: string | null;
  successRate: number;
  createdAt: string;
}

export interface WebhookDelivery {
  id: string;
  webhookId: string;
  eventType: string;
  statusCode: number;
  requestPayload: string;
  responsePayload: string | null;
  duration: number;
  success: boolean;
  createdAt: string;
}

export interface SettlementSummary {
  period: string;
  totalAmount: number;
  totalFee: number;
  netAmount: number;
  transactionCount: number;
  refundAmount: number;
  byGateway: {
    gateway: string;
    amount: number;
    fee: number;
    count: number;
  }[];
}

export interface PaymentAnalytics {
  totalRevenue: number;
  todayRevenue: number;
  pendingAmount: number;
  refundedAmount: number;
  totalFees: number;
  revenueByGateway: { name: string; value: number; color: string }[];
  transactionTrend: { date: string; count: number; amount: number }[];
  successRateByGateway: { gateway: string; rate: number; total: number; successful: number }[];
}

export const GATEWAY_CONFIG: Record<string, {
  name: string;
  icon: string;
  color: string;
  bgColor: string;
  darkBgColor: string;
  textColor: string;
}> = {
  stripe: {
    name: 'Stripe',
    icon: '\uD83D\uDCB3',
    color: '#635BFF',
    bgColor: 'bg-purple-100',
    darkBgColor: 'dark:bg-purple-950/30',
    textColor: 'text-purple-700 dark:text-purple-400',
  },
  paypal: {
    name: 'PayPal',
    icon: '\uD83C\uDDFE',
    color: '#003087',
    bgColor: 'bg-blue-100',
    darkBgColor: 'dark:bg-blue-950/30',
    textColor: 'text-blue-700 dark:text-blue-400',
  },
  bkash: {
    name: 'bKash',
    icon: '\uD83D\uDCF1',
    color: '#E2136E',
    bgColor: 'bg-pink-100',
    darkBgColor: 'dark:bg-pink-950/30',
    textColor: 'text-pink-700 dark:text-pink-400',
  },
  nagad: {
    name: 'Nagad',
    icon: '\uD83D\uDCF2',
    color: '#F6921E',
    bgColor: 'bg-orange-100',
    darkBgColor: 'dark:bg-orange-950/30',
    textColor: 'text-orange-700 dark:text-orange-400',
  },
  sslcommerz: {
    name: 'SSLCommerz',
    icon: '\uD83D\uDD12',
    color: '#00A651',
    bgColor: 'bg-teal-100',
    darkBgColor: 'dark:bg-teal-950/30',
    textColor: 'text-teal-700 dark:text-teal-400',
  },
  rocket: {
    name: 'Rocket',
    icon: '\uD83D\uDE80',
    color: '#8B2F8B',
    bgColor: 'bg-fuchsia-100',
    darkBgColor: 'dark:bg-fuchsia-950/30',
    textColor: 'text-fuchsia-700 dark:text-fuchsia-400',
  },
};

export function getGatewayColor(gateway: string): string {
  return GATEWAY_CONFIG[gateway]?.color || '#6B7280';
}

export function getMethodBadge(method: string): string {
  const colors: Record<string, string> = {
    bkash: 'bg-pink-100 text-pink-800 dark:bg-pink-950/30 dark:text-pink-400',
    nagad: 'bg-orange-100 text-orange-800 dark:bg-orange-950/30 dark:text-orange-400',
    stripe: 'bg-purple-100 text-purple-800 dark:bg-purple-950/30 dark:text-purple-400',
    paypal: 'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400',
    sslcommerz: 'bg-teal-100 text-teal-800 dark:bg-teal-950/30 dark:text-teal-400',
    rocket: 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950/30 dark:text-fuchsia-400',
    cod: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  };
  return colors[method] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
}
