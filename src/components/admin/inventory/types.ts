export interface WarehouseFormData {
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  manager: string;
  capacity: string;
  isActive: boolean;
}

export interface AdjustmentFormData {
  productId: string;
  warehouseId: string;
  type: string;
  quantity: string;
  reason: string;
  notes: string;
}

export interface POFormData {
  supplierName: string;
  notes: string;
  expectedDate: string;
}

export interface POItemForm {
  productId: string;
  quantity: string;
  unitCost: string;
}

export interface DashboardData {
  summary: {
    totalProducts: number;
    inStockProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalWarehouses: number;
    activeWarehouses: number;
    pendingPOs: number;
    pendingAdjustments: number;
  };
  stockDistribution: Array<{ name: string; value: number; color: string }>;
  recentMovementsChart: Array<{ date: string; stockIn: number; stockOut: number }>;
  recentLogs: Array<{
    id: string;
    type: string;
    quantity: number;
    createdAt: string;
    product?: { id: string; name: string };
    warehouse?: { id: string; name: string };
  }>;
  topLowStock: Array<{
    id: string;
    name: string;
    stock: number;
    lowStockThreshold: number;
    warehouse?: { name: string };
  }>;
}

export const emptyWarehouseForm: WarehouseFormData = {
  name: '', code: '', address: '', city: '', state: '',
  phone: '', email: '', manager: '', capacity: '10000', isActive: true,
};

export const emptyAdjustmentForm: AdjustmentFormData = {
  productId: '', warehouseId: '', type: 'increase', quantity: '', reason: '', notes: '',
};

export const emptyPOForm: POFormData = {
  supplierName: '', notes: '', expectedDate: '',
};

export const emptyPOItem: POItemForm = {
  productId: '', quantity: '', unitCost: '',
};
