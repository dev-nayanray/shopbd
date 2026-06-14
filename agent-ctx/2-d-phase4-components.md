# Task 2-d: Phase 4 Components & API Routes

## Agent
Phase 4 Component Builder

## Task
Create 4 admin components and their API routes for Phase 4 (SCM, BI, AI Copilot, Workflow)

## Files Created

### Admin Components (4)
- `src/components/admin/AdminScm.tsx` - Supply Chain Management with 4 tabs (Suppliers, Supplier Products, Demand Forecast, Procurement)
- `src/components/admin/AdminBi.tsx` - Business Intelligence with 4 tabs (Dashboards, KPIs, ETL Pipelines, Custom Reports)
- `src/components/admin/AdminAiCopilot.tsx` - AI Copilot chat interface with 3 panels (sidebar, chat, insights)
- `src/components/admin/AdminWorkflow.tsx` - Workflow Automation with 4 tabs (Workflows, Builder, Executions, Templates)

### SCM API Routes (4)
- `src/app/api/scm/suppliers/route.ts` - GET/POST/PUT
- `src/app/api/scm/supplier-products/route.ts` - GET/POST
- `src/app/api/scm/demand-forecasts/route.ts` - GET/POST
- `src/app/api/scm/procurement/route.ts` - GET/POST/PUT

### BI API Routes (4)
- `src/app/api/bi/dashboards/route.ts` - GET/POST
- `src/app/api/bi/widgets/route.ts` - GET/POST
- `src/app/api/bi/kpis/route.ts` - GET/POST
- `src/app/api/bi/etl-pipelines/route.ts` - GET/POST/PUT

### AI Copilot API Routes (3)
- `src/app/api/copilot/conversations/route.ts` - GET/POST
- `src/app/api/copilot/conversations/[id]/messages/route.ts` - GET/POST (uses ZAI SDK)
- `src/app/api/copilot/insights/route.ts` - GET

### Workflow API Routes (4)
- `src/app/api/workflow/workflows/route.ts` - GET/POST
- `src/app/api/workflow/workflows/[id]/route.ts` - GET/PUT/DELETE
- `src/app/api/workflow/workflows/[id]/steps/route.ts` - GET/POST/PUT
- `src/app/api/workflow/workflows/[id]/execute/route.ts` - POST

### Modified Files (2)
- `src/stores/ui-store.ts` - Added 14 new AdminSection values
- `src/components/admin/AdminLayout.tsx` - Added 4 sidebar sections, imports, and routing

## Key Implementation Details
- AI Copilot message endpoint uses `z-ai-web-dev-sdk` with system prompt and conversation history
- All API routes use `import { db } from '@/lib/db'` and `NextRequest/NextResponse`
- All components use `'use client'` directive and shadcn/ui components
- Procurement API supports approve/submit/cancel actions via PUT
- BI KPIs API supports both definitions and snapshots via `mode` parameter
- Workflow builder supports visual step editing with type selection
- 6 pre-built workflow templates for common automation scenarios
