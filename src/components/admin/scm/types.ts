export interface Supplier {
  id: string;
  name: string;
  code: string | null;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  leadTimeDays: number;
  minimumOrder: number;
  paymentTerms: string | null;
  rating: number;
  status: string;
  performance: string | null;
  createdAt: string;
}

export interface SupplierProduct {
  id: string;
  supplierId: string;
  productId: string;
  supplierSku: string | null;
  costPrice: number;
  minOrderQty: number;
  leadTimeDays: number | null;
  isPreferred: boolean;
  createdAt: string;
}

export interface DemandForecast {
  id: string;
  productId: string | null;
  periodStart: string;
  periodEnd: string;
  predictedDemand: number;
  confidence: number;
  actualDemand: number | null;
  method: string;
  createdAt: string;
}

export interface ProcurementRequest {
  id: string;
  type: string;
  status: string;
  priority: string;
  requestedBy: string | null;
  approvedBy: string | null;
  notes: string | null;
  totalAmount: number;
  items: ProcurementRequestItem[];
  createdAt: string;
}

export interface ProcurementRequestItem {
  id: string;
  productId: string | null;
  supplierId: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes: string | null;
}

export const SUPPLIER_STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
  blacklisted: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const PROCUREMENT_STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300',
  submitted: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  ordered: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const PROCUREMENT_TYPE_COLORS: Record<string, string> = {
  reorder: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  new_product: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  emergency: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};
