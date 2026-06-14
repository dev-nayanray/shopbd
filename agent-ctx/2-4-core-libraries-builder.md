# Task 2-4: Core Libraries Builder

## Task Summary
Built 5 production-ready core library files for ShopBD's Phase 3 multi-tenant SaaS platform.

## Files Created

### 1. `/home/z/my-project/src/lib/tenant.ts` - Multi-Tenant Infrastructure
- **resolveTenant(host)**: Resolves tenant from subdomain or custom domain with caching
- **getTenantContext(request)**: Assembles full context (tenant + subscription + theme + features + limits) from request
- **createTenant(data)**: Creates tenant with default theme config, free subscription, and feature flags
- **updateTenant(id, data)**: Partial update with conflict validation
- **suspendTenant(id, reason)**: Suspension with reason in settings JSON
- **checkTenantLimits(tenantId, metric)**: Plan limit enforcement
- **getTenantSettings(tenantId)**: Parsed JSON settings with cache
- **addFeatureFlag / removeFeatureFlag / hasFeature**: Feature flag CRUD
- Default limits per plan: free(50 products), starter(500), professional(5K), business(25K), enterprise(unlimited)

### 2. `/home/z/my-project/src/lib/subscription.ts` - SaaS Subscription System
- **getPlans / getPlan**: Plan listing with 30-min cache
- **createSubscription**: Full lifecycle with billing period, trial, initial invoice
- **upgradeSubscription**: Immediate upgrade with prorated invoice calculation
- **downgradeSubscription**: Plan change with limit updates
- **cancelSubscription**: Immediate or end-of-period cancellation
- **reactivateSubscription**: Reactivation with new billing period
- **checkSubscriptionActive**: Status check with trial expiration handling
- **recordUsage / getUsage**: Per-metric per-period usage tracking
- **createInvoice / getSubscriptionInvoices**: Invoice management
- **createStripeCheckoutSession**: Stripe Checkout API integration
- **handleStripeWebhook**: Handles 6 event types (checkout, subscription update/delete, invoice success/fail)
- **createStripeCustomer**: Stripe customer creation via REST API
- **PLAN_LIMITS**: Constants for all 5 plan tiers
- **isWithinLimit**: Limit checking with tenant overrides and plan fallback

### 3. `/home/z/my-project/src/lib/theme-engine.ts` - Theme Builder Engine
- **getThemeConfig / updateThemeConfig / resetThemeConfig**: Full CRUD with upsert pattern
- **getAvailableThemes**: Marketplace listing with 30-min cache
- **applyTheme**: Apply marketplace theme with config merge, increment download count
- **updateHomepageSections**: Section config with type validation (6 types), auto-sorting
- **updateHeaderConfig**: Header with style, search, categories, cart, logo position, top bar
- **updateFooterConfig**: Footer with style, columns (max 5), newsletter, social, copyright
- **validateCustomCSS**: Security validation (dangerous patterns, braces balance, 100KB limit)
- **generateThemeCSS**: Complete CSS custom properties generation (~120 lines)
  - Color system with hover/light variants and WCAG contrast
  - Typography, border radius, layout, shadows, transitions
  - Button, card, input, container base styles
  - Custom CSS injection
- Color utilities: adjustColor (lighten/darken), getContrastColor (WCAG luminance), isValidColor

### 4. `/home/z/my-project/src/lib/webhook-dispatcher.ts` - Webhook System
- **registerWebhook**: URL validation, event matching, tenant limit enforcement
- **updateWebhook**: URL/events/active status updates
- **deleteWebhook**: Cascade delete with deliveries
- **dispatchWebhook**: Event dispatch with wildcard matching (order.*, *)
- **verifyWebhookSignature**: HMAC-SHA256 with timing-safe comparison
- **retryFailedWebhooks**: Batch retry for due deliveries
- Delivery logging: status code, response body (truncated to 1KB)
- Retry: exponential backoff with jitter (1min-1hr), max 5 retries
- Auto-disable after 25 consecutive failures
- Secure secret generation with crypto.randomBytes

### 5. `/home/z/my-project/src/lib/api-key.ts` - API Key Management
- **generateApiKey**: Secure key with type prefixes (pk_live_, sk_live_, sk_secret_)
- **validateApiKey**: SHA-256 hash lookup, expiration check, auto-deactivate expired
- **revokeApiKey**: Deactivation with cache invalidation
- **rotateApiKey**: New key with same permissions, old key deactivated
- **listApiKeys**: Masked identifiers (never expose hash or raw key)
- **hasPermission / hasAllPermissions / hasAnyPermission**: Hierarchical permission checking
  - Admin grants all, write implies read, resource wildcards
- SHA-256 key hashing: raw keys never stored in DB
- 14 granular permissions: read, write, admin, products:*, orders:*, customers:*, analytics:*, settings:*, billing:*, webhooks:*
- Tenant API key limit enforcement from limits JSON

## Design Decisions
- All JSON fields use JSON.parse/stringify for SQLite compatibility
- Cache integration via existing cache.ts (5-30 min TTLs depending on data volatility)
- crypto module for all security-sensitive operations (HMAC, key generation, hashing)
- Upsert patterns for theme config to handle creation gracefully
- Non-blocking lastUsedAt updates for API keys
- Timing-safe comparison for webhook signature verification
- Truncated response storage for webhook deliveries (1KB max)
