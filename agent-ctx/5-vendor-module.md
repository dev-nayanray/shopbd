# Task 5 - Module 5: Vendors - Work Record

## Summary
Rewrote AdminVendors.tsx and AdminVendorApprovals.tsx as comprehensive vendor management modules for ShopBD CommerceOS. Created sub-components for organization and added new API routes for admin payout management.

## Files Modified
1. **`src/stores/ui-store.ts`** - Added `'vendors-payouts'` and `'vendors-analytics'` to `AdminSection` type
2. **`src/components/admin/AdminLayout.tsx`** - Added Payouts and Analytics sidebar items under Vendors, updated routing to include new vendor sections
3. **`src/app/api/vendors/[id]/route.ts`** - Added `commissionRate`, `nidNumber`, `tradeLicense` to PATCH allowed fields; added DELETE endpoint (soft-delete via suspension)
4. **`src/components/admin/AdminVendors.tsx`** - Complete rewrite with tab-based interface (All Vendors, Commissions, Payouts, Analytics), synced to adminSection
5. **`src/components/admin/AdminVendorApprovals.tsx`** - Complete rewrite with enhanced approval queue (pending/rejected tabs, completeness scoring, document review, confirm dialogs)

## Files Created
1. **`src/components/admin/vendors/types.ts`** - Shared types, constants, commission tiers, withdrawal methods
2. **`src/components/admin/vendors/VendorDetailView.tsx`** - Full vendor detail view with tabs (Overview, Products, Orders, Payouts, Settings)
3. **`src/components/admin/vendors/VendorOnboardingDialog.tsx`** - 4-step onboarding flow (Business Info → Bank Details → Documents → Commission)
4. **`src/components/admin/vendors/CommissionSystem.tsx`** - Commission management with rates table, tiered rules, and calculator
5. **`src/components/admin/vendors/VendorPayouts.tsx`** - Payout management with pending/history tabs, process/reject actions
6. **`src/components/admin/vendors/VendorAnalytics.tsx`** - Analytics with Recharts (bar/line), top vendors, status distribution
7. **`src/app/api/admin/vendor-withdrawals/route.ts`** - GET endpoint for admin to list all vendor withdrawals
8. **`src/app/api/admin/vendor-withdrawals/[id]/route.ts`** - PATCH endpoint for admin to approve/reject/process withdrawals

## Features Implemented

### AdminVendors.tsx (Tab-based, synced to adminSection)
1. **All Vendors** (vendors-all) - Data table with Logo, Store Name, Owner, Email, Products, Sales, Rating, Commission, Status, Actions
   - Search, filter by status & verification, sortable columns, pagination
   - Row click → Vendor Detail View
   - Actions: View, Edit Commission, Approve/Verify/Suspend/Delete with confirm dialogs
   - Onboarding dialog (4-step wizard)
2. **Commissions** (vendors-commissions) - Commission rates per vendor, tiered rules, calculator
3. **Payouts** (vendors-payouts) - Pending payouts, history, process/reject actions, min threshold
4. **Analytics** (vendors-analytics) - Stats cards, revenue bar chart, growth line chart, top vendors table, status distribution

### AdminVendorApprovals.tsx
- Pending/Rejected tabs
- Completeness score per application
- Document status indicators (NID, Trade License)
- Full review dialog with Business Info, Bank Details, Documents sections
- Approve/Reject with confirmation dialogs and notes

### VendorDetailView
- Profile card with status, verification badge
- 6 metric cards (Revenue, Orders, Products, Rating, Balance, Commission)
- 5 internal tabs: Overview, Products, Orders, Payouts, Settings
- Status actions, commission editing

## Design
- Emerald primary color
- BDT (৳) currency
- Responsive layout
- Dark mode support
- Loading skeletons
- Emerald-themed gradient borders on stat cards

## API Enhancements
- PATCH /api/vendors/[id] now supports commissionRate, nidNumber, tradeLicense
- DELETE /api/vendors/[id] soft-deletes via suspension
- GET /api/admin/vendor-withdrawals lists all withdrawals with vendor info
- PATCH /api/admin/vendor-withdrawals/[id] processes payouts
