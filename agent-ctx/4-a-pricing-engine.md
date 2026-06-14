# Task 4-a: AdminPricingEngine Component

## Summary
Created `/src/components/admin/AdminPricingEngine.tsx` — a comprehensive SaaS Pricing & Monetization Engine component for ShopBD CommerceOS Phase 6.

## Component Details

### Structure
- `'use client'` React component with 4 tabs
- Named export `AdminPricingEngine` + default export
- ~700 lines of code
- Zero lint errors

### Tabs
1. **Plans** — 5 pricing plan cards (Free $0, Starter $29/mo, Growth $79/mo, Pro $199/mo, Enterprise Custom) with color-coded tiers, limits grid, features list, trial badges, Edit/Toggle buttons, Add Plan dialog
2. **Feature Gates** — 12-row table with feature key, name, category, min plan (color-coded), add-on only, price, active toggle, Add Feature Gate dialog
3. **Add-ons** — 5 add-on cards (SMS Pack, AI Credits, Extra Storage, API Calls, Priority Support) with description, pricing, subscriber count, toggle, Add Add-on dialog
4. **Coupons** — 7-row table with code, discount type/value, redemptions, valid period, status badges, active toggle, Add Coupon dialog

### Design
- Emerald/green primary accent (NO blue/indigo)
- Pro plan highlighted with gradient header and "Most Popular" badge
- Quick stats bar (Total Subscribers, Monthly Revenue, Active Add-ons, Active Coupons)
- Responsive grid layouts
- Professional color-coded tier system

### Dependencies
- shadcn/ui: Card, Tabs, Button, Badge, Input, Label, Select, Switch, Dialog, Table
- lucide-react: 16 icons (DollarSign, CreditCard, Tag, Gift, Plus, Pencil, ToggleLeft, ToggleRight, Shield, Zap, Package, Check, X, Star, Crown)
- useUIStore from @/stores/ui-store
