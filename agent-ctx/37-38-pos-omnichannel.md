# Modules 37-38: POS System & Omnichannel

## Task IDs: 37, 38

## What was done
- Rewrote all POS sub-components in `/src/components/admin/pos/` (5 tabs + types)
- Rewrote all Omnichannel sub-components in `/src/components/admin/omnichannel/` (5 tabs + types)
- Rewrote main admin components `AdminPos.tsx` and `AdminOmnichannel.tsx`
- All components use 'use client', tab-based navigation synced with adminSection
- Emerald primary, BDT currency, responsive, dark mode, loading skeletons
- API routes already existed, no changes needed
- Prisma models already existed, no changes needed
- All files pass lint with zero errors

## File summary
- `src/components/admin/AdminPos.tsx` (79 lines) - Main POS component with tab nav
- `src/components/admin/pos/PosOverview.tsx` (180 lines) - Stats, bar chart, pie chart
- `src/components/admin/pos/TerminalsTab.tsx` (180 lines) - Terminal CRUD with status monitoring
- `src/components/admin/pos/SessionsTab.tsx` (192 lines) - Session open/close with cash count
- `src/components/admin/pos/TransactionsTab.tsx` (189 lines) - Transaction history with refund
- `src/components/admin/pos/SettingsTab.tsx` (109 lines) - Receipt, tax, payment, barcode config
- `src/components/admin/pos/types.ts` - Type definitions
- `src/components/admin/AdminOmnichannel.tsx` (79 lines) - Main Omnichannel component with tab nav
- `src/components/admin/omnichannel/OmnichannelOverview.tsx` (156 lines) - Stats, channel comparison chart
- `src/components/admin/omnichannel/ChannelsTab.tsx` (192 lines) - Channel connect/disconnect with sync
- `src/components/admin/omnichannel/ProductSyncTab.tsx` (128 lines) - Product sync status with bulk sync
- `src/components/admin/omnichannel/OrderSyncTab.tsx` (131 lines) - Channel orders with import
- `src/components/admin/omnichannel/SyncLogsTab.tsx` (156 lines) - Log table with filters
- `src/components/admin/omnichannel/types.ts` - Type definitions + PLATFORM_CONFIG
