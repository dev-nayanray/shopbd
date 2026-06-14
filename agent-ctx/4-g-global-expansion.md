# Task 4-g: AdminGlobalExpansion Component

## Summary
Created `/home/z/my-project/src/components/admin/AdminGlobalExpansion.tsx` — a Global Expansion System component for ShopBD CommerceOS Phase 6.

## Details
- **File**: `src/components/admin/AdminGlobalExpansion.tsx` (1128 lines)
- **Exports**: `export function AdminGlobalExpansion()` + `export default AdminGlobalExpansion`

### Three Tabs
1. **Regions** — Regional configuration with:
   - Simplified world map visualization (colored region cards)
   - 5 region cards: US (North America), EU (Europe), ASIA (Asia Pacific), MENA (Middle East & North Africa), LATAM (Latin America)
   - Each card shows: region name, status (active/planned), tenant count, revenue, languages count, currencies count, payment methods count
   - Expand/click for region details (countries, local currencies, primary languages, configure routing button)
   - Add Region dialog

2. **Languages** — Multi-language management:
   - Stats cards: active (10), in-progress (6), planned (4), avg completion
   - Filter by status dropdown
   - Table with 20 languages: Language Name, Code, Direction (LTR/RTL), Completion %, Status, Tenant Coverage
   - Progress bars for translation completion
   - Add Language dialog

3. **Payments** — Local payment method routing:
   - Region filter dropdown
   - All regions view: payment methods grouped by region in card layout
   - Single region view: table layout
   - 16 payment methods: Cards, Mobile Banking (bKash, Nagad, Rocket), Bank Transfer, E-Wallets, Cash on Delivery
   - Type-specific icons and status indicators
   - Add Payment Method dialog

### Design
- Emerald/green accent throughout
- Demo data only, no API calls
- Zero lint errors/warnings
