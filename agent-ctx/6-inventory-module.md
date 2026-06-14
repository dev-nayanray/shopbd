# Task 6 - Inventory Module

## Summary
Rewrote all inventory admin components into a comprehensive tab-based module with 6 sub-components.

## Files Modified
- `prisma/schema.prisma` - Added capacity to Warehouse, warehouseId/status/updatedAt to StockAdjustment
- `src/types/index.ts` - Updated Warehouse, InventoryLog, StockAdjustment, PurchaseOrder, PurchaseOrderItem, StockAlert types
- `src/app/api/inventory/warehouses/route.ts` - Added currentStock calculation, capacity support
- `src/app/api/inventory/warehouses/[id]/route.ts` - Added detail view with products, utilization%, lowStockProducts
- `src/app/api/inventory/logs/route.ts` - Added more movement types
- `src/app/api/inventory/adjustments/route.ts` - Added warehouseId, status filtering, PATCH for approval
- `src/app/api/inventory/alerts/route.ts` - Added PATCH for threshold configuration
- `src/app/api/inventory/dashboard/route.ts` - NEW dashboard API
- `src/components/admin/AdminInventory.tsx` - Complete rewrite with tab-based layout
- `src/components/admin/AdminLayout.tsx` - Updated routing for all inventory sub-sections

## Files Created
- `src/components/admin/inventory/types.ts`
- `src/components/admin/inventory/InventoryDashboard.tsx`
- `src/components/admin/inventory/WarehousesTab.tsx`
- `src/components/admin/inventory/StockLogsTab.tsx`
- `src/components/admin/inventory/AdjustmentsTab.tsx`
- `src/components/admin/inventory/PurchaseOrdersTab.tsx`
- `src/components/admin/inventory/AlertsTab.tsx`
- `src/app/api/inventory/dashboard/route.ts`

## Tab Layout (synced with adminSection)
1. **Dashboard (inventory)** - Summary cards, charts, recent activity, top low stock
2. **Warehouses (inventory-warehouses)** - List + detail view with zone layout
3. **Stock Logs (inventory-logs)** - Filterable log table with CSV export
4. **Adjustments (inventory-adjustments)** - CRUD with approval workflow
5. **Purchase Orders (inventory-purchase-orders)** - Full PO lifecycle management
6. **Alerts (inventory-alerts)** - Low stock alerts with threshold config and quick restock
