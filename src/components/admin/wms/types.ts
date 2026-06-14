export interface BinLocation {
  id: string;
  warehouseId: string;
  code: string;
  zone: string | null;
  aisle: string | null;
  rack: string | null;
  shelf: string | null;
  capacity: number;
  currentQty: number;
  isActive: boolean;
  createdAt: string;
}

export interface StockTransfer {
  id: string;
  transferNumber: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  status: string;
  requestedBy: string | null;
  shippedAt: string | null;
  receivedAt: string | null;
  notes: string | null;
  items: StockTransferItem[];
  createdAt: string;
}

export interface StockTransferItem {
  id: string;
  productId: string;
  quantity: number;
  receivedQty: number;
}

export interface PickList {
  id: string;
  orderId: string | null;
  warehouseId: string;
  status: string;
  assignedTo: string | null;
  priority: string;
  items: PickListItem[];
  createdAt: string;
}

export interface PickListItem {
  id: string;
  productId: string;
  binLocationId: string | null;
  quantity: number;
  pickedQty: number;
  status: string;
}

export interface PackOrder {
  id: string;
  orderId: string | null;
  warehouseId: string;
  status: string;
  packedBy: string | null;
  weight: number | null;
  dimensions: string | null;
  trackingNumber: string | null;
  createdAt: string;
}

export interface WarehouseStaff {
  id: string;
  name: string;
  role: string;
  zone: string | null;
  shiftsCompleted: number;
  picksToday: number;
  packsToday: number;
  status: string;
}

export const TRANSFER_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  in_transit: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  received: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const PICK_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  in_progress: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  completed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const PACK_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  packing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  packed: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  shipped: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
};

export const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
  normal: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  high: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  urgent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
};

export const ZONE_COLORS: Record<string, string> = {
  receiving: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  storage: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  packing: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  shipping: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
};
