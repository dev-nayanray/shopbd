export interface Shipment {
  id: string;
  orderId: string;
  provider: string | null;
  trackingId: string | null;
  trackingNumber: string | null;
  status: string;
  weight: number | null;
  codAmount: number | null;
  deliveryFee: number | null;
  senderInfo: string | null;
  receiverInfo: string | null;
  labelUrl: string | null;
  estimatedDelivery: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  createdAt: string;
  updatedAt: string;
  order?: {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    paymentMethod: string;
    shippingAddress: string | null;
  };
  trackingUpdates?: TrackingUpdate[];
}

export interface TrackingUpdate {
  id: string;
  shipmentId: string;
  status: string;
  location: string | null;
  description: string | null;
  trackedAt: string;
}

export interface CourierConfig {
  id: string;
  name: string;
  slug: string;
  enabled: boolean;
  apiCredentials: {
    apiKey: string;
    apiSecret: string;
    baseUrl: string;
  };
  serviceAreas: string[];
  rateConfig: {
    insideDhaka: number;
    outsideDhaka: number;
    codCharge: number;
  };
  performance: {
    totalDelivered: number;
    avgDeliveryDays: number;
    failedRate: number;
    returnRate: number;
  };
}

export interface ShippingZoneItem {
  id: string;
  name: string;
  regions: string[];
  methods: ShippingMethodItem[];
  isActive: boolean;
  createdAt: string;
}

export interface ShippingMethodItem {
  id: string;
  name: string;
  type: string;
  cost: number;
  minOrderAmount: number | null;
  maxWeight: number | null;
  estimatedDays: string | null;
  isActive: boolean;
}

export interface ShippingLabel {
  orderNumber: string;
  trackingNumber: string;
  provider: string;
  status: string;
  sender: {
    name: string;
    address: string;
    phone: string;
    email?: string;
  };
  receiver: {
    name: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
  };
  items: { name: string; quantity: number; weight: number | null }[];
  totalWeight: number;
  codAmount: number | null;
  deliveryFee: number | null;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  shippedAt: string | null;
  estimatedDelivery: string | null;
}

export type ShipmentStatus =
  | 'pending'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'failed'
  | 'returned';

export const SHIPMENT_STATUS_COLORS: Record<ShipmentStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  picked_up: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  in_transit: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  out_for_delivery: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  returned: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
};

export const BD_DIVISIONS = [
  'Dhaka',
  'Chittagong',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barisal',
  'Rangpur',
  'Mymensingh',
];
