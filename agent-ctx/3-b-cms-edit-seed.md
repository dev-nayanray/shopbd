# Task 3-b: CMS Edit & Seed Functionality

## Summary
Added edit functionality to all 4 CMS tab components (PagesTab, BannersTab, BlocksTab, SlidersTab) and a Seed Demo Data button to CmsOverview.

## Files Modified
1. `/src/components/admin/cms/CmsOverview.tsx` — Added "Seed Demo Data" button with loading state
2. `/src/components/admin/cms/PagesTab.tsx` — Added edit mode with Pencil icon, PATCH support
3. `/src/components/admin/cms/BannersTab.tsx` — Added edit mode with Pencil icon, PATCH support
4. `/src/components/admin/cms/BlocksTab.tsx` — Added edit mode with Pencil icon, PATCH support
5. `/src/components/admin/cms/SlidersTab.tsx` — Added edit mode with Pencil icon, PATCH support, loads slider items

## Key Pattern Used
Each tab follows the same edit pattern:
- `editingId` state tracks whether creating or editing
- `openCreate()` resets form to defaults, sets editingId to null
- `openEdit(item)` pre-fills form with item data, sets editingId
- `handleSave()` branches: PATCH /api/cms/{type}/{editingId} if editing, POST otherwise
- Dialog title/description/button text switch between create and edit modes
- Pencil icon button added to actions column
- editingId cleaned up on dialog close

## Lint
0 errors, 816 warnings (all pre-existing)
