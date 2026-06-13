# Agent Context - Task 2: Seed Script & API Routes

## Agent: Backend Agent
## Task ID: 2

### What was done:
1. Installed `bcryptjs` and `@types/bcryptjs` for password hashing
2. Created comprehensive seed script at `prisma/seed.ts` with all required demo data
3. Created 17 API route endpoints under `src/app/api/`
4. Ran `db:push` to ensure schema is in sync
5. Ran seed script successfully - all data populated
6. Verified all API endpoints work correctly via curl tests
7. All lint checks pass

### Key decisions:
- Used bcryptjs (not bcrypt) for cross-platform compatibility
- Flash deal prices are calculated dynamically in API responses, not stored
- Average ratings are computed on-the-fly from review data
- Cart and wishlist use userId query param for demo (no auth)
- Orders API includes coupon verification and shipping cost calculation
- Admin dashboard includes monthly sales data for chart rendering

### Files modified/created:
- `prisma/seed.ts` (new)
- `src/app/api/products/route.ts` (new)
- `src/app/api/products/[slug]/route.ts` (new)
- `src/app/api/categories/route.ts` (new)
- `src/app/api/brands/route.ts` (new)
- `src/app/api/flash-deals/route.ts` (new)
- `src/app/api/cart/route.ts` (new)
- `src/app/api/wishlist/route.ts` (new)
- `src/app/api/orders/route.ts` (new)
- `src/app/api/orders/[id]/route.ts` (new)
- `src/app/api/coupons/verify/route.ts` (new)
- `src/app/api/reviews/route.ts` (new)
- `src/app/api/admin/dashboard/route.ts` (new)
- `src/app/api/admin/products/route.ts` (new)
- `src/app/api/admin/orders/route.ts` (new)
- `src/app/api/blog/route.ts` (new)
- `src/app/api/settings/route.ts` (new)
- `src/app/api/search/route.ts` (new)

### Database state:
- SQLite database at `db/custom.db` is fully populated with seed data
- 25 products, 10 categories, 10 brands, 6 orders, 12 reviews, etc.

### For next agents:
- The `db` client is at `import { db } from '@/lib/db'`
- All API routes are ready for frontend consumption
- Product images use placeholder paths like `/products/product-1.jpg`
- Currency is BDT (Bangladeshi Taka) with symbol ৳
