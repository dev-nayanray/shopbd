# Task 2-a, 2-b: CRM & ERP Components

## Summary
Created AdminCrm.tsx and AdminErp.tsx admin panels with full API route support for Phase 4 Enterprise CRM and ERP/Accounting features.

## Files Created

### Components
- `src/components/admin/AdminCrm.tsx` - Enterprise CRM panel (6 tabs: Dashboard, Contacts, Pipeline, Tasks, Activities, Sales Team)
- `src/components/admin/AdminErp.tsx` - ERP/Accounting panel (7 tabs: Dashboard, Chart of Accounts, Journal Entries, Vendor Bills, Cost Centers, Financial Statements, Assets)

### CRM API Routes
- `src/app/api/crm/contacts/route.ts` - GET (search/filter/pagination), POST (create)
- `src/app/api/crm/contacts/[id]/route.ts` - GET, PUT, DELETE
- `src/app/api/crm/deals/route.ts` - GET (with pipeline summary), POST
- `src/app/api/crm/deals/[id]/route.ts` - PUT, DELETE
- `src/app/api/crm/activities/route.ts` - GET, POST (auto-update lastContactedAt)
- `src/app/api/crm/tasks/route.ts` - GET, POST, PUT
- `src/app/api/crm/communications/route.ts` - GET, POST
- `src/app/api/crm/sales-team/route.ts` - GET, POST
- `src/app/api/crm/leads/score/route.ts` - POST (multi-factor scoring)

### ERP API Routes
- `src/app/api/erp/accounts/route.ts` - GET (grouped chart of accounts), POST
- `src/app/api/erp/journal-entries/route.ts` - GET (with lines), POST (balanced validation)
- `src/app/api/erp/journal-entries/[id]/route.ts` - PUT (post/reverse with balance updates)
- `src/app/api/erp/vendor-bills/route.ts` - GET (with summary), POST
- `src/app/api/erp/cost-centers/route.ts` - GET, POST
- `src/app/api/erp/financial-statements/route.ts` - GET (generate BS/IS/CF)
- `src/app/api/erp/assets/route.ts` - GET (with depreciation), POST, PUT

## Files Modified
- `src/stores/ui-store.ts` - Added 14 new AdminSection values (crm-*, erp-*)
- `src/components/admin/AdminLayout.tsx` - Added CRM/ERP sidebar entries, imports, routing

## Key Features
- CRM: Multi-factor lead scoring, kanban deal pipeline, contact lifecycle management, task workflow, activity timeline
- ERP: Double-entry bookkeeping with balanced validation, post/reverse with automatic account balance updates, financial statement generation from live account balances, asset depreciation calculation
