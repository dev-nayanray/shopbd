# ShopBD CommerceOS — Security Architecture

> **Version:** 5.0 | **Last Updated:** 2025-03-04 | **Status:** Production

---

## Table of Contents

1. [Security Overview](#security-overview)
2. [Zero Trust Architecture](#zero-trust-architecture)
3. [WAF Rules and Patterns](#waf-rules-and-patterns)
4. [Rate Limiting Tiers](#rate-limiting-tiers)
5. [Bot Detection System](#bot-detection-system)
6. [IP Reputation System](#ip-reputation-system)
7. [Session Anomaly Detection](#session-anomaly-detection)
8. [Device Fingerprinting](#device-fingerprinting)
9. [Authentication Flow](#authentication-flow)
10. [Authorization (RBAC)](#authorization-rbac)
11. [Data Encryption](#data-encryption)

---

## Security Overview

CommerceOS implements a **defense-in-depth** security model with multiple protective layers. Every request passes through the security pipeline in `src/proxy.ts` before reaching any application logic.

```mermaid
graph TB
    Request["Incoming Request"] --> Layer1["Layer 1: WAF<br/>Pattern matching"]
    Layer1 -->|Blocked| Block1["403 Forbidden"]
    Layer1 -->|Clean| Layer2["Layer 2: Bot Detection<br/>Headless + UA analysis"]
    Layer2 -->|Bot| Block2["Challenge / Block"]
    Layer2 -->|Human| Layer3["Layer 3: IP Reputation<br/>Blacklist + VPN detection"]
    Layer3 -->|Blacklisted| Block3["Block IP"]
    Layer3 -->|Clean| Layer4["Layer 4: Rate Limiting<br/>4-tier sliding window"]
    Layer4 -->|Exceeded| Block4["429 Too Many Requests"]
    Layer4 -->|OK| Layer5["Layer 5: Device Fingerprint<br/>Trust scoring"]
    Layer5 --> Layer6["Layer 6: Session Anomaly<br/>Geo-velocity + concurrent"]
    Layer6 -->|Anomaly| Block5["Require 2FA / Block"]
    Layer6 -->|OK| Trust["Trust Score Calculation"]
    Trust --> Route["Route to Handler<br/>With trust context"]

    style Block1 fill:#e74c3c,color:#fff
    style Block2 fill:#e74c3c,color:#fff
    style Block3 fill:#e74c3c,color:#fff
    style Block4 fill:#e74c3c,color:#fff
    style Block5 fill:#e74c3c,color:#fff
    style Trust fill:#2ecc71,color:#fff
```

---

## Zero Trust Architecture

CommerceOS follows Zero Trust principles: **never trust, always verify**. No request is implicitly trusted based on network location.

### Zero Trust Principles

| Principle | Implementation |
|-----------|---------------|
| **Verify explicitly** | Every request authenticated and authorized |
| **Use least-privilege access** | RBAC with 4 roles, granular permissions |
| **Assume breach** | Defense in depth, anomaly detection, rapid response |

### Trust Score Model

Every request is assigned a **Trust Score** (0-100) based on multiple signals:

```mermaid
graph LR
    subgraph "Trust Score Inputs"
        Auth["Authentication<br/>+40 if authenticated"]
        Role["Role Level<br/>+20 admin, +10 vendor"]
        Device["Device Trust<br/>+10 known device"]
        IP["IP Reputation<br/>+10 clean IP"]
        History["Request History<br/>+10 clean history"]
        2FA["2FA Status<br/>+10 if enabled"]
    end

    subgraph "Trust Tiers"
        Untrusted["untrusted<br/>0-30"]
        Public["public<br/>31-50"]
        Authenticated["authenticated<br/>51-80"]
        Admin["admin<br/>81-100"]
    end

    Auth --> Untrusted
    Auth --> Public
    Auth --> Authenticated
    Auth --> Admin
```

| Trust Tier | Score Range | Access Level |
|-----------|-------------|-------------|
| `untrusted` | 0-30 | Public pages only, CAPTCHA challenge |
| `public` | 31-50 | Browse catalog, search, view products |
| `authenticated` | 51-80 | Place orders, manage profile, vendor operations |
| `admin` | 81-100 | Admin panel, system configuration, user management |

### Threat Assessment

Each request undergoes threat assessment:

| Factor | Weight | Scoring |
|--------|--------|---------|
| WAF pattern match | Critical | +100 (instant block) |
| Known bot user-agent | High | +50 |
| Headless browser | High | +40 |
| Blacklisted IP | Critical | +100 (instant block) |
| VPN/Proxy | Medium | +20 |
| Suspicious geo | Low | +10 |
| Rate limit exceeded | Medium | +30 |
| Session anomaly | High | +40 |
| Unusual request pattern | Low | +10 |

**Threat score ≥ 50 → Block** | **Threat score ≥ 30 → Challenge (CAPTCHA/2FA)**

---

## WAF Rules and Patterns

The Web Application Firewall in `src/proxy.ts` inspects request URLs and bodies for known attack patterns.

### Pattern Detection

| Attack Type | Pattern | Action |
|-------------|---------|--------|
| **SQL Injection** | `' OR 1=1`, `UNION SELECT`, `DROP TABLE`, `--`, `;--` | Block (403) |
| **XSS** | `<script>`, `javascript:`, `onerror=`, `onload=` | Block (403) |
| **Path Traversal** | `../`, `..\\`, `/etc/passwd`, `/proc/self` | Block (403) |
| **Command Injection** | `; ls`, `` `whoami` ``, `$(cat`, `| rm` | Block (403) |
| **LDAP Injection** | `)(cn=`, `*)(objectClass=` | Block (403) |
| **SSRF** | `http://127.0.0.1`, `http://169.254.169.254`, `http://metadata` | Block (403) |
| **Log Injection** | `\n`, `\r\n`, `%0d%0a` in headers | Sanitize |
| **Prototype Pollution** | `__proto__`, `constructor.prototype` | Block (403) |
| **NoSQL Injection** | `$where`, `$gt`, `$ne`, `$regex` in query | Block (403) |

### WAF Processing Flow

```mermaid
graph TD
    Request["Request URL + Body"] --> Check1["SQL Injection Check"]
    Check1 -->|Match| Block["Block: 403"]
    Check1 -->|Clean| Check2["XSS Check"]
    Check2 -->|Match| Block
    Check2 -->|Clean| Check3["Path Traversal Check"]
    Check3 -->|Match| Block
    Check3 -->|Clean| Check4["Command Injection Check"]
    Check4 -->|Match| Block
    Check4 -->|Clean| Check5["SSRF Check"]
    Check5 -->|Match| Block
    Check5 -->|Clean| Pass["Pass to next layer"]
```

### Request Size Limits

| Resource | Limit | Enforcement |
|----------|-------|-------------|
| Request body | 10 MB | Nginx: `client_max_body_size` |
| URL length | 2,048 chars | Nginx: `large_client_header_buffers` |
| Header size | 8 KB | Nginx default |
| File upload | 50 MB | Nginx: `proxy-body-size` |
| Number of headers | 100 | Application-level |

---

## Rate Limiting Tiers

The rate limiter in `src/lib/rate-limit.ts` uses an **in-memory sliding window counter** keyed by `IP:endpoint`.

### Rate Limit Tiers

```mermaid
graph LR
    subgraph "Tier 1: Auth Endpoints"
        T1["5 requests / 15 min<br/>Password reset, 2FA"]
    end

    subgraph "Tier 2: Login Endpoints"
        T2["10 requests / 15 min<br/>Sign in, OAuth callback"]
    end

    subgraph "Tier 3: API Endpoints"
        T3["60 requests / 1 min<br/>All API routes"]
    end

    subgraph "Tier 4: Default"
        T4["10 requests / 1 min<br/>Unrecognized endpoints"]
    end
```

| Tier | Window | Max Requests | Endpoint Pattern | Purpose |
|------|--------|-------------|-----------------|---------|
| **Auth** | 15 min | 5 | `/api/auth/forgot-password`, `/api/auth/2fa/*` | Prevent credential stuffing |
| **Login** | 15 min | 10 | `/api/auth/[...nextauth]`, `/api/auth/register` | Prevent brute force |
| **API** | 1 min | 60 | `/api/*` (general) | Prevent API abuse |
| **Default** | 1 min | 10 | All other routes | Fallback protection |

### Rate Limit Response

When rate-limited, the API returns:

```json
{
  "error": "Too many requests",
  "retryAfter": 45
}
```

With HTTP headers:
- `X-RateLimit-Limit`: Maximum requests allowed
- `X-RateLimit-Remaining`: Remaining requests in window
- `X-RateLimit-Reset`: Timestamp when window resets
- `Retry-After`: Seconds until retry is allowed

### Key Generation

Rate limit keys are generated by combining the client IP with the endpoint:

```typescript
// Key format: "IP:endpoint"
function getClientKey(request: Request, endpoint: string): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown';
  return `${ip}:${endpoint}`;
}
```

### Production Enhancement: Redis

For multi-pod deployments, the in-memory rate limiter should be replaced with a Redis-backed implementation:

```typescript
// Redis-based rate limiting (production)
import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

async function rateLimit(key: string, windowMs: number, maxRequests: number) {
  const now = Date.now();
  const windowKey = `ratelimit:${key}:${Math.floor(now / windowMs)}`;
  const count = await redis.incr(windowKey);
  if (count === 1) await redis.expire(windowKey, Math.ceil(windowMs / 1000));
  return { allowed: count <= maxRequests, remaining: Math.max(0, maxRequests - count) };
}
```

---

## Bot Detection System

### Detection Methods

```mermaid
graph TD
    Request["Request"] --> UA["User-Agent Analysis"]
    UA -->|Known bot UA| Block1["Block / Challenge"]
    UA -->|Clean| Headless["Headless Browser Detection"]
    Headless -->|Headless| Block2["Block / Rate Limit"]
    Headless -->|Normal| Pattern["Request Pattern Analysis"]
    Pattern -->|Bot pattern| Block3["Block / CAPTCHA"]
    Pattern -->|Normal| Pass["Pass"]

    style Block1 fill:#e74c3c,color:#fff
    style Block2 fill:#e74c3c,color:#fff
    style Block3 fill:#e74c3c,color:#fff
```

### Known Bot User-Agents

| Bot Category | Patterns | Action |
|-------------|----------|--------|
| **Search crawlers** | `Googlebot`, `bingbot`, `Baiduspider` | Allow (with rate limit) |
| **SEO tools** | `AhrefsBot`, `SemrushBot`, `MJ12bot` | Allow (strict rate limit) |
| **Scrapers** | `python-requests`, `curl/`, `wget/`, `httpie` | Block or challenge |
| **Headless browsers** | `HeadlessChrome`, `PhantomJS`, `Selenium`, `puppeteer` | Block |
| **Attack tools** | `sqlmap`, `nikto`, `nmap`, `masscan` | Block immediately |
| **Unknown bots** | Empty UA, `Mozilla/0.0` | Block |

### Headless Browser Detection

| Signal | Detection Method |
|--------|-----------------|
| `HeadlessChrome` in UA | String match |
| `PhantomJS` in UA | String match |
| Missing `navigator.webdriver` | Client-side check |
| Missing plugins array | Client-side check |
| Unnatural screen resolution | Client-side check |
| Missing touch events | Client-side check |
| Timing anomalies | Request timing analysis |

### Bot Protection Configuration (SaaS)

Tenant-level bot protection is configured via `BotProtectionConfig` model:

| Field | Type | Description |
|-------|------|-------------|
| `enabled` | Boolean | Enable/disable bot protection |
| `challengeType` | String | `none`, `captcha`, `turnstile` |
| `whitelist` | JSON | List of allowed bot user-agents |
| `blockThreshold` | Number | Score threshold for blocking |

---

## IP Reputation System

### IP Categorization

```mermaid
graph LR
    subgraph "IP Categories"
        Clean["Clean IP<br/>No flags"]
        Suspicious["Suspicious<br/>1-2 flags"]
        Blacklisted["Blacklisted<br/>3+ flags or critical"]
        Whitelisted["Whitelisted<br/>Known good IPs"]
    end

    Clean -->|"Abuse detected"| Suspicious
    Suspicious -->|"Continued abuse"| Blacklisted
    Blacklisted -->|"No abuse for 30d"| Suspicious
    Suspicious -->|"No abuse for 7d"| Clean
    Whitelisted -->|"Never"| Blacklisted
```

### IP Flagging Signals

| Signal | Source | Weight |
|--------|--------|--------|
| **VPN/Proxy detection** | Geo-IP database | +10 |
| **TOR exit node** | TOR relay list | +50 (auto-blacklist) |
| **Data center IP** | ASN lookup | +20 |
| **Known attack source** | Threat intelligence | +100 (auto-blacklist) |
| **Previous rate limit** | Internal log | +5 |
| **Previous WAF block** | Internal log | +15 |
| **Multiple accounts** | Internal analysis | +10 |
| **Geographic anomaly** | Geo-velocity | +10 |

### Auto-Blacklist Rules

| Rule | Condition | Action |
|------|-----------|--------|
| **3 failed logins in 15 min** | Same IP + email | Temp blacklist (1 hour) |
| **5 WAF blocks in 1 hour** | Same IP | Temp blacklist (24 hours) |
| **10 rate limit violations in 1 hour** | Same IP | Temp blacklist (1 hour) |
| **Any SQL injection attempt** | Same IP | Permanent blacklist |
| **Any SSRF attempt** | Same IP | Permanent blacklist |

### IP Store Management

```typescript
interface IpStore {
  blacklist: Set<string>;        // Blocked IPs
  whitelist: Set<string>;        // Always-allowed IPs
  rateLimitHits: Map<string, number>;  // Rate limit violation count
  wafBlocks: Map<string, number>;     // WAF block count
  failedLogins: Map<string, number>;  // Failed login count
}
```

---

## Session Anomaly Detection

### Anomaly Detection Signals

```mermaid
graph TD
    Session["Current Session"] --> GeoVelocity["Geo-Velocity Check"]
    Session --> Concurrent["Concurrent Session Check"]
    Session --> DeviceChange["Device Change Check"]
    Session --> Behavior["Behavioral Analysis"]

    GeoVelocity -->|Impossible travel| Flag1["Flag: High"]
    Concurrent -->|3+ sessions| Flag2["Flag: Medium"]
    DeviceChange -->|New device for user| Flag3["Flag: Low"]
    Behavior -->|Unusual patterns| Flag4["Flag: Medium"]

    Flag1 --> Decision["Require 2FA / Block"]
    Flag2 --> Decision
    Flag3 --> Decision
    Flag4 --> Decision
```

### Geo-Velocity Detection

| Scenario | Detection | Action |
|----------|-----------|--------|
| Login from different country within 1 hour | Impossible travel | Require 2FA |
| Login from different continent within 4 hours | Suspicious | Flag + notify user |
| Sequential logins > 500 km/hour travel speed | Impossible travel | Block + notify |

### Concurrent Session Limits

| Role | Max Concurrent Sessions | Action on Exceed |
|------|------------------------|-----------------|
| `customer` | 3 | Invalidate oldest |
| `vendor` | 5 | Invalidate oldest |
| `admin` | 2 | Block new session |
| `super_admin` | 1 | Block new session |

### Session Monitoring Model

| Field | Type | Description |
|-------|------|-------------|
| `userId` | String | User identifier |
| `ip` | String | Current IP address |
| `country` | String | Geo-located country |
| `isAnomalous` | Boolean | Anomaly flag |
| `trustScore` | Number | Session trust score |
| `lastActivity` | DateTime | Last activity timestamp |

---

## Device Fingerprinting

### Fingerprint Components

| Component | Source | Entropy |
|-----------|--------|---------|
| **User-Agent** | `navigator.userAgent` | High |
| **Screen resolution** | `screen.width × screen.height` | Medium |
| **Timezone** | `Intl.DateTimeFormat().resolvedOptions().timeZone` | Low |
| **Language** | `navigator.language` | Low |
| **Platform** | `navigator.platform` | Medium |
| **Canvas hash** | Canvas rendering fingerprint | High |
| **WebGL renderer** | GPU information | Medium |
| **Font list** | Installed fonts detection | High |
| **Plugins** | `navigator.plugins` | Medium |
| **Touch support** | `navigator.maxTouchPoints` | Low |

### Fingerprint Trust Model

```mermaid
graph LR
    subgraph "Known Device"
        K1["Seen 5+ times"]
        K2["No associated fraud"]
        K3["Same user consistently"]
        K4["Trust: HIGH"]
    end

    subgraph "New Device"
        N1["First time seen"]
        N2["No fraud history"]
        N3["Trust: MEDIUM"]
    end

    subgraph "Suspicious Device"
        S1["Headless browser"]
        S2["Multiple user accounts"]
        S3["Trust: LOW"]
    end
```

### Device Trust Model

| Field | Type | Description |
|-------|------|-------------|
| `hash` | String | Unique fingerprint hash |
| `browser` | String | Browser family + version |
| `os` | String | Operating system |
| `isHeadless` | Boolean | Headless browser detection |
| `trustScore` | Number | 0-100 device trust score |

---

## Authentication Flow

CommerceOS uses **NextAuth.js** with a JWT-based session strategy, supporting multiple authentication providers.

### Authentication Providers

```mermaid
graph TB
    subgraph "Authentication Providers"
        Credentials["Credentials Provider<br/>Email + Password"]
        Google["Google OAuth 2.0"]
        GitHub["GitHub OAuth"]
    end

    subgraph "Session Strategy"
        JWT["JWT Token<br/>30-day expiry"]
        Session["Session Object<br/>User + role + status + 2FA"]
    end

    subgraph "Two-Factor Authentication"
        TOTP["TOTP<br/>Time-based OTP"]
        Backup["Backup Codes"]
    end

    Credentials --> JWT
    Google --> JWT
    GitHub --> JWT
    JWT --> Session
    TOTP --> Session
```

### Authentication Flow (Credentials)

```mermaid
sequenceDiagram
    participant C as Client
    participant NA as NextAuth
    participant DB as Database
    participant LA as LoginAttempt
    participant EB as Event Bus

    C->>NA: POST /api/auth/callback/credentials
    NA->>DB: Find user by email
    alt User not found
        NA-->>C: Error: No account found
    end

    NA->>NA: Check account status
    alt Account banned/suspended
        NA-->>C: Error: Account suspended
    end

    NA->>NA: Verify password (bcrypt)
    alt Invalid password
        NA->>LA: Log failed attempt
        NA-->>C: Error: Invalid password
    end

    alt Password valid
        NA->>NA: Check 2FA
        alt 2FA enabled
            NA-->>C: Require 2FA code
            C->>NA: POST /api/auth/2fa/verify
            NA->>NA: Verify TOTP code
            alt Invalid code
                NA-->>C: Error: Invalid 2FA code
            end
        end
        NA->>LA: Log successful login
        NA->>DB: Update lastLoginAt, loginCount++
        NA->>EB: user.login event
        NA->>NA: Create JWT token
        NA-->>C: Session + JWT
    end
```

### JWT Token Structure

```json
{
  "id": "clx...",
  "email": "user@example.com",
  "name": "User Name",
  "role": "admin",
  "status": "active",
  "twoFactorEnabled": true,
  "emailVerified": true,
  "avatar": "https://...",
  "iat": 1709553600,
  "exp": 1712145600
}
```

### Session Configuration

| Parameter | Value |
|-----------|-------|
| **Strategy** | JWT (stateless) |
| **Max age** | 30 days |
| **Update age** | 24 hours (re-fetch user data) |
| **Signing algorithm** | HS256 |
| **Secret** | `NEXTAUTH_SECRET` (64-char random) |

### Password Security

| Parameter | Value |
|-----------|-------|
| **Hashing algorithm** | bcrypt |
| **Salt rounds** | 12 |
| **Minimum length** | 8 characters |
| **Complexity** | Mixed case + number recommended |
| **Breach check** | Optional HaveIBeenPwned API |

### 2FA Implementation

| Feature | Detail |
|---------|--------|
| **Method** | TOTP (RFC 6238) |
| **App support** | Google Authenticator, Authy, 1Password |
| **Secret storage** | Encrypted in `User.twoFactorSecret` |
| **Enable flow** | `/api/auth/2fa/enable` → Generate secret → Verify first code → Enable |
| **Verify flow** | `/api/auth/2fa/verify` → Check TOTP code ± 1 window |
| **Disable flow** | `/api/auth/2fa/disable` → Verify password → Disable |
| **Backup codes** | Generated on enable, single-use |

---

## Authorization (RBAC)

### Role Hierarchy

```mermaid
graph TD
    SuperAdmin["super_admin<br/>Full system access"]
    Admin["admin<br/>Platform management"]
    Vendor["vendor<br/>Store management"]
    Customer["customer<br/>Shopping only"]

    SuperAdmin -->|"escalate"| Admin
    Admin -->|"manage"| Vendor
    Admin -->|"manage"| Customer
    Vendor -->|"view own"| Customer
```

### Role Definitions

| Role | Level | Scope | Capabilities |
|------|-------|-------|-------------|
| `super_admin` | 4 | Global | System config, all tenants, infrastructure, all data |
| `admin` | 3 | Tenant | Products, orders, customers, vendors, reports, settings |
| `vendor` | 2 | Own store | Own products, own orders, own earnings, own profile |
| `customer` | 1 | Self | Browse, order, manage own profile, reviews, wishlist |

### Permission Matrix

| Resource | super_admin | admin | vendor | customer |
|----------|:-----------:|:-----:|:------:|:--------:|
| **System Settings** | ✅ | ❌ | ❌ | ❌ |
| **Tenant Management** | ✅ | ❌ | ❌ | ❌ |
| **Infrastructure** | ✅ | ❌ | ❌ | ❌ |
| **All Products** | ✅ | ✅ | ❌ | ❌ |
| **Own Products** | ✅ | ✅ | ✅ | ❌ |
| **All Orders** | ✅ | ✅ | ❌ | ❌ |
| **Own Orders** | ✅ | ✅ | ✅ | ✅ |
| **All Customers** | ✅ | ✅ | ❌ | ❌ |
| **Own Profile** | ✅ | ✅ | ✅ | ✅ |
| **All Vendors** | ✅ | ✅ | ❌ | ❌ |
| **Own Vendor Profile** | ✅ | ✅ | ✅ | ❌ |
| **Financial Reports** | ✅ | ✅ | Own only | ❌ |
| **Support Tickets** | ✅ | ✅ | Own only | Own only |
| **API Keys** | ✅ | ✅ | ❌ | ❌ |
| **Webhooks** | ✅ | ✅ | ❌ | ❌ |
| **AI Engine** | ✅ | ✅ | ❌ | ❌ |
| **Browse Products** | ✅ | ✅ | ✅ | ✅ |
| **Place Orders** | ✅ | ✅ | ✅ | ✅ |
| **Write Reviews** | ✅ | ✅ | ✅ | ✅ |

### RBAC Implementation

Authorization is enforced at the API route level:

```typescript
// Example: Admin-only route
export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !['super_admin', 'admin'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }
  // ... handler logic
}

// Example: Resource ownership check
export async function GET(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (session?.user.role === 'vendor') {
    const resource = await db.resource.findUnique({ where: { id: params.id } });
    if (resource?.vendorId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }
  // ... handler logic
}
```

### Tenant-Level RBAC

Within a tenant, additional roles apply:

| Tenant Role | Capabilities |
|------------|-------------|
| `owner` | Full tenant management, billing, all features |
| `admin` | All features except billing and subscription |
| `member` | Read-only access to assigned features |
| `viewer` | Dashboard and reports only |

---

## Data Encryption

### Encryption at Rest

| Data Type | Encryption | Key Management |
|-----------|-----------|---------------|
| **Database** | AES-256 (RDS encryption) | AWS KMS |
| **S3 Objects** | AES-256 (SSE-S3 or SSE-KMS) | AWS KMS |
| **Secrets** | AWS Secrets Manager | AWS KMS |
| **Backups** | AES-256 (RDS snapshot encryption) | AWS KMS |

### Encryption in Transit

| Connection | Protocol | Certificate |
|-----------|----------|-------------|
| **Client → CloudFront** | TLS 1.2+ | ACM Certificate |
| **CloudFront → Origin** | TLS 1.2+ | ACM Certificate |
| **App → Database** | SSL/TLS | RDS Certificate |
| **App → Redis** | TLS | ElastiCache Certificate |
| **App → External APIs** | TLS 1.2+ | Public CA |
| **Internal pod → pod** | mTLS (via Istio/Linkerd) | Service Mesh CA |

### Sensitive Data Handling

| Data | Storage | Access |
|------|---------|--------|
| **Passwords** | bcrypt hash (12 rounds) | Never decrypted |
| **2FA Secrets** | Encrypted in DB | Decrypted only for TOTP verification |
| **Payment Cards** | Never stored | Tokenized via Stripe |
| **API Keys** | Hashed (SHA-256) | Only shown once at creation |
| **OAuth Tokens** | Encrypted in DB | Decrypted for API calls |
| **Session Tokens** | JWT (signed) | Verified, never decrypted |
| **PII (email, phone)** | Plain text in DB | Field-level access control |

### Webhook Secret Verification

All webhook endpoints verify signatures:

```typescript
// Stripe webhook verification
const signature = request.headers.get('stripe-signature');
const body = await request.text();
const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
```

### Security Headers

All responses include security headers via Nginx and Next.js middleware:

| Header | Value | Purpose |
|--------|-------|---------|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains; preload` | Force HTTPS |
| `X-Content-Type-Options` | `nosniff` | Prevent MIME sniffing |
| `X-Frame-Options` | `DENY` | Prevent clickjacking |
| `X-XSS-Protection` | `1; mode=block` | XSS filtering |
| `Content-Security-Policy` | `default-src 'self'; ...` | CSP |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Referrer control |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Feature restriction |

### Audit Trail

All security-relevant events are logged:

| Event | Model | Fields |
|-------|-------|--------|
| **Login** | `LoginAttempt` | email, success, reason, ip, userAgent |
| **Auth changes** | `AuditLog` | userId, action, entity, changes |
| **Security events** | `SecurityEvent` | userId, type, ip, userAgent, details |
| **Admin actions** | `AuditLog` | userId, action, entity, entityId, changes |
| **Failed access** | `SecurityEvent` | userId, type, attemptedResource |
| **2FA events** | `SecurityEvent` | userId, type (enable/disable/verify) |
| **Rate limit** | `SecurityEvent` | ip, endpoint, limit |
| **WAF blocks** | `SecurityEvent` | ip, pattern, url |
