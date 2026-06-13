# Task 16-c: AuthModal + CustomerSupport + VendorStorePage

## Summary
Built three storefront components for ShopBD eCommerce platform:

### 1. AuthModal.tsx (Complete Rewrite)
- 3 tab views: Login, Register, Forgot Password
- Social login (Google, GitHub) via loginWithOAuth
- Password strength indicator (Weak/Fair/Strong) with criteria checklist
- Email verification notice with token input after registration
- 2FA code input (6-digit) for two-factor authentication flow
- Forgot password with email input and success state
- Error/success messages, loading states, form validation

### 2. CustomerSupport.tsx (New)
- 4 tabs: My Tickets, FAQ, Knowledge Base, Live Chat
- Tickets: CRUD with /api/support/tickets, detail view with replies
- FAQ: Grouped by category, expandable cards, category filter
- Knowledge Base: Searchable, article detail view, tags
- Live Chat: Conversations, message display, polling (5s), send messages

### 3. VendorStorePage.tsx (New)
- Banner, logo, verified badge, social links
- Products grid with add-to-cart, wishlist
- Reviews with rating breakdown
- About tab with store info and stats

### 4. Integration
- Added 'support' and 'vendor' views to page.tsx
- Added 'support' to ViewMode type
- Added Support navigation in Header (desktop, mobile, dropdown)

## Files Modified
- `/src/components/storefront/AuthModal.tsx` - Complete rewrite
- `/src/components/storefront/CustomerSupport.tsx` - New file
- `/src/components/storefront/VendorStorePage.tsx` - New file
- `/src/app/page.tsx` - Added imports and view routing
- `/src/types/index.ts` - Added 'support' to ViewMode
- `/src/components/storefront/Header.tsx` - Added Support navigation
