# ShopBD CommerceOS — Database Architecture

> **Version:** 5.0 | **Last Updated:** 2025-03-04 | **Status:** Production
> **Total Models:** 184 | **ORM:** Prisma | **Databases:** SQLite (dev) / PostgreSQL 16 (prod)

---

## Table of Contents

1. [Database Overview](#database-overview)
2. [Entity Relationship Diagram](#entity-relationship-diagram)
3. [Models by Domain](#models-by-domain)
4. [Entity Relationships](#entity-relationships)
5. [Indexing Strategy](#indexing-strategy)
6. [Migration Procedures](#migration-procedures)
7. [Connection Pooling](#connection-pooling)
8. [Multi-Tenant Data Isolation](#multi-tenant-data-isolation)
9. [Read Replica Strategy](#read-replica-strategy)

---

## Database Overview

CommerceOS uses **Prisma ORM** with a dual-database strategy:
- **Development**: SQLite for zero-configuration local development
- **Production**: PostgreSQL 16 on AWS RDS Multi-AZ for reliability and performance

The schema contains **184 Prisma models** organized across **15+ domains**, supporting the full commerce platform from user authentication to AI-powered analytics.

```mermaid
graph TB
    subgraph "Application Layer"
        App["Next.js App"]
        PrismaClient["Prisma Client<br/>Type-safe queries"]
    end

    subgraph "Connection Management"
        Pool["Connection Pool<br/>20 connections / 10s timeout"]
    end

    subgraph "Databases"
        SQLite["SQLite<br/>Development<br/>Single file: db/custom.db"]
        PG["PostgreSQL 16<br/>Production<br/>AWS RDS Multi-AZ"]
        Replica1["Read Replica 1<br/>US East"]
        Replica2["Read Replica 2<br/>EU West"]
    end

    App --> PrismaClient
    PrismaClient --> Pool
    Pool --> SQLite
    Pool --> PG
    PG --> Replica1
    PG --> Replica2
```

| Property | Development | Production |
|----------|-------------|------------|
| **Database** | SQLite 3 | PostgreSQL 16 |
| **Location** | `db/custom.db` | AWS RDS Multi-AZ |
| **Connection** | File-based | `postgresql://...?connection_limit=20&pool_timeout=10` |
| **Read Replicas** | None | 2 (US), 1 (EU), 1 (AP) |
| **Storage** | Local file | 200GB (US), 200GB (EU), 100GB (AP) |
| **Instance Class** | N/A | db.r6g.large |
| **Encryption** | None | AES-256 at rest, TLS in transit |
| **Backup** | Manual | Automated daily + Point-in-time recovery |

---

## Entity Relationship Diagram

Due to the scale (184 models), the ER diagram is presented by domain group:

```mermaid
graph TB
    subgraph "User & Auth Domain"
        User["User"]
        Account["Account"]
        Session["Session"]
        LoginAttempt["LoginAttempt"]
        VerificationToken["VerificationToken"]
        PasswordResetToken["PasswordResetToken"]
        TwoFactorConfirmation["TwoFactorConfirmation"]
        Address["Address"]
    end

    subgraph "Product Domain"
        Product["Product"]
        ProductVariation["ProductVariation"]
        ProductAttribute["ProductAttribute"]
        Category["Category"]
        Brand["Brand"]
        FlashDeal["FlashDeal"]
        Review["Review"]
        ReviewHelpful["ReviewHelpful"]
    end

    subgraph "Order Domain"
        Order["Order"]
        OrderItem["OrderItem"]
        OrderStatusHistory["OrderStatusHistory"]
        Refund["Refund"]
        CartItem["CartItem"]
        WishlistItem["WishlistItem"]
        Coupon["Coupon"]
        GiftCard["GiftCard"]
    end

    subgraph "Shipping Domain"
        ShippingZone["ShippingZone"]
        ShippingMethod["ShippingMethod"]
        Shipment["Shipment"]
        ShipmentTrackingUpdate["ShipmentTrackingUpdate"]
    end

    subgraph "Payment Domain"
        PaymentTransaction["PaymentTransaction"]
        PaymentWebhookLog["PaymentWebhookLog"]
    end

    subgraph "Vendor Domain"
        VendorProfile["VendorProfile"]
        VendorWithdrawal["VendorWithdrawal"]
        VendorReview["VendorReview"]
    end

    subgraph "Inventory & WMS Domain"
        Warehouse["Warehouse"]
        InventoryLog["InventoryLog"]
        StockAdjustment["StockAdjustment"]
        PurchaseOrder["PurchaseOrder"]
        PurchaseOrderItem["PurchaseOrderItem"]
        BinLocation["BinLocation"]
        StockTransfer["StockTransfer"]
        StockTransferItem["StockTransferItem"]
        PickList["PickList"]
        PickListItem["PickListItem"]
        PackOrder["PackOrder"]
        Supplier["Supplier"]
        SupplierProduct["SupplierProduct"]
        DemandForecast["DemandForecast"]
        ProcurementRequest["ProcurementRequest"]
        ProcurementRequestItem["ProcurementRequestItem"]
    end

    subgraph "SaaS / Tenant Domain"
        Tenant["Tenant"]
        TenantUser["TenantUser"]
        TenantSubscription["TenantSubscription"]
        SubscriptionPlan["SubscriptionPlan"]
        SubscriptionInvoice["SubscriptionInvoice"]
        UsageRecord["UsageRecord"]
        TenantThemeConfig["TenantThemeConfig"]
        Theme["Theme"]
        TenantAnalytic["TenantAnalytic"]
        CohortData["CohortData"]
        ConversionFunnel["ConversionFunnel"]
        ApiKey["ApiKey"]
        Webhook["Webhook"]
        WebhookDelivery["WebhookDelivery"]
        Plugin["Plugin"]
        TenantPlugin["TenantPlugin"]
        SearchConfig["SearchConfig"]
        SearchQuery["SearchQuery"]
        Currency["Currency"]
        Language["Language"]
        Translation["Translation"]
        TaxRule["TaxRule"]
        GeoPricingRule["GeoPricingRule"]
        SsoConnection["SsoConnection"]
        FraudRule["FraudRule"]
        FraudEvent["FraudEvent"]
        BotProtectionConfig["BotProtectionConfig"]
        ErrorLog["ErrorLog"]
        PerformanceMetric["PerformanceMetric"]
        HealthCheck["HealthCheck"]
        Report["Report"]
        AiModel["AiModel"]
        AiRecommendation["AiRecommendation"]
        CustomerSegment["CustomerSegment"]
        DynamicPricingRule["DynamicPricingRule"]
    end

    User --> Order
    User --> Review
    User --> VendorProfile
    Product --> OrderItem
    Product --> Category
    Product --> Brand
    Order --> OrderItem
    Order --> Shipment
    Order --> PaymentTransaction
    VendorProfile --> Product
    Warehouse --> InventoryLog
    Tenant --> TenantUser
    Tenant --> TenantSubscription
```

---

## Models by Domain

### User & Auth (8 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `User` | Core user entity | `id`, `email` (unique), `role`, `status`, `twoFactorEnabled`, `loyaltyPoints` |
| `Account` | OAuth provider accounts | `provider`, `providerAccountId`, `access_token`, `refresh_token` |
| `Session` | User sessions | `sessionToken`, `expires` |
| `VerificationToken` | Email verification tokens | `identifier`, `token`, `expires` |
| `PasswordResetToken` | Password reset tokens | `email`, `token`, `expires` |
| `TwoFactorConfirmation` | 2FA confirmation tracking | `userId` |
| `LoginAttempt` | Login audit trail | `email`, `success`, `reason`, `ip`, `userAgent` |
| `Address` | User addresses | `name`, `phone`, `address`, `city`, `country`, `isDefault` |

### Product & Catalog (8 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `Product` | Core product entity | `name`, `slug` (unique), `price`, `salePrice`, `status`, `seoTitle`, `seoDescription` |
| `ProductVariation` | Size/color variants | `sku`, `price`, `stock`, `attributes` (JSON) |
| `ProductAttribute` | Custom attributes | `name`, `type`, `values` (JSON) |
| `Category` | Hierarchical categories | `name`, `slug` (unique), `parentId`, `level`, `productCount` |
| `Brand` | Brand information | `name`, `slug` (unique), `logo`, `isFeatured` |
| `FlashDeal` | Time-limited deals | `title`, `discountPercentage`, `startsAt`, `endsAt`, `maxQuantity` |
| `Review` | Product reviews | `rating` (1-5), `title`, `comment`, `isVerified` |
| `ReviewHelpful` | Review helpfulness votes | `reviewId`, `userId`, `isHelpful` |

### Order & Cart (8 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `Order` | Order entity | `orderNumber` (unique), `status`, `total`, `subtotal`, `discount`, `shippingCost` |
| `OrderItem` | Order line items | `productName`, `quantity`, `price`, `total` |
| `OrderStatusHistory` | Status change log | `status`, `comment`, `changedBy` |
| `Refund` | Refund records | `amount`, `reason`, `status` |
| `CartItem` | Shopping cart | `quantity`, `price` |
| `WishlistItem` | User wishlist | `productId`, `userId` |
| `Coupon` | Discount codes | `code` (unique), `type`, `value`, `minPurchase`, `usageLimit`, `usedCount` |
| `GiftCard` | Gift cards | `code` (unique), `balance`, `initialBalance`, `isActive` |

### Shipping (4 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `ShippingZone` | Geographic zones | `name`, `countries`, `states`, `cities` |
| `ShippingMethod` | Delivery options | `name`, `price`, `estimatedDays`, `carrier` |
| `Shipment` | Shipment tracking | `trackingNumber`, `carrier`, `status`, `estimatedDelivery` |
| `ShipmentTrackingUpdate` | Tracking history | `status`, `location`, `description`, `timestamp` |

### Payment (2 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `PaymentTransaction` | Payment records | `transactionId`, `gateway`, `amount`, `currency`, `status`, `method` |
| `PaymentWebhookLog` | Gateway webhook logs | `gateway`, `eventType`, `payload` (JSON), `processed` |

### Vendor & Marketplace (3 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `VendorProfile` | Vendor business details | `storeName` (unique), `status`, `commissionRate`, `bankInfo` (JSON) |
| `VendorWithdrawal` | Payout requests | `amount`, `method`, `status`, `processedAt` |
| `VendorReview` | Vendor ratings | `rating`, `comment` |

### Inventory, WMS & SCM (16 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `Warehouse` | Storage locations | `name`, `code`, `address`, `capacity`, `isActive` |
| `InventoryLog` | Stock change audit | `type`, `quantity`, `previousStock`, `newStock`, `reason` |
| `StockAdjustment` | Manual adjustments | `type` (add/remove), `quantity`, `reason`, `status` |
| `PurchaseOrder` | PO lifecycle | `poNumber`, `status`, `totalAmount`, `expectedDelivery` |
| `PurchaseOrderItem` | PO line items | `productId`, `quantity`, `unitPrice`, `receivedQuantity` |
| `BinLocation` | WMS bin mapping | `code`, `zone`, `aisle`, `rack`, `shelf` |
| `StockTransfer` | Inter-warehouse transfers | `transferNumber`, `status`, `fromWarehouseId`, `toWarehouseId` |
| `StockTransferItem` | Transfer line items | `productId`, `quantity`, `receivedQuantity` |
| `PickList` | Pick orders | `status`, `assignedTo`, `priority` |
| `PickListItem` | Pick items | `productId`, `quantity`, `binLocationId`, `picked` |
| `PackOrder` | Pack orders | `status`, `weight`, `dimensions` |
| `Supplier` | Supplier management | `name`, `code`, `contactEmail`, `leadTime` |
| `SupplierProduct` | Supplier-product mapping | `supplierId`, `productId`, `costPrice`, `minOrderQty` |
| `DemandForecast` | AI demand predictions | `productId`, `warehouseId`, `predictedDemand`, `confidence` |
| `ProcurementRequest` | Procurement workflow | `status`, `priority`, `totalAmount` |
| `ProcurementRequestItem` | Procurement items | `productId`, `quantity`, `estimatedCost` |

### CRM (7 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `CrmContact` | Contact management | `firstName`, `lastName`, `email`, `company`, `leadScore` |
| `CrmContactNote` | Contact notes | `content`, `contactId` |
| `CrmActivity` | Activity timeline | `type`, `subject`, `description`, `dueDate` |
| `CrmDeal` | Deal pipeline | `title`, `value`, `stage`, `probability`, `expectedCloseDate` |
| `CrmTask` | Follow-up tasks | `title`, `status`, `priority`, `dueDate`, `assignedTo` |
| `CrmCommunication` | Communication log | `type`, `subject`, `body`, `direction` |
| `SalesTeam` | Sales team | `name`, `members` (JSON), `target`, `achieved` |

### ERP & Finance (8 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `ChartOfAccount` | Accounting chart | `code`, `name`, `type`, `parentId`, `balance` |
| `JournalEntry` | Double-entry records | `entryNumber`, `date`, `description`, `totalDebit`, `totalCredit` |
| `JournalLine` | Journal line items | `accountId`, `debit`, `credit`, `description` |
| `VendorBill` | Vendor invoices | `billNumber`, `vendorId`, `amount`, `status`, `dueDate` |
| `CostCenter` | Cost allocation | `name`, `code`, `budget`, `actual`, `variance` |
| `FinancialStatement` | Financial reports | `type`, `period`, `data` (JSON) |
| `Asset` | Fixed assets | `name`, `code`, `purchaseDate`, `purchasePrice`, `currentValue`, `depreciationRate` |

### HRM (7 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `Employee` | Employee records | `employeeId`, `firstName`, `lastName`, `department`, `position`, `status` |
| `Attendance` | Attendance tracking | `checkIn`, `checkOut`, `status`, `overtimeHours` |
| `LeaveRequest` | Leave management | `type`, `startDate`, `endDate`, `status`, `reason` |
| `PayrollRun` | Payroll periods | `period`, `status`, `totalAmount` |
| `PayrollItem` | Individual payslips | `employeeId`, `basicSalary`, `deductions`, `netPay` |
| `PerformanceReview` | Reviews | `reviewerId`, `rating`, `comments`, `status` |
| `Department` | Departments | `name`, `code`, `headId`, `budget` |

### POS (3 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `PosTerminal` | POS devices | `name`, `location`, `status`, `storeId` |
| `PosSession` | POS shifts | `openedAt`, `closedAt`, `openingCash`, `closingCash`, `status` |
| `PosTransaction` | POS sales | `transactionNumber`, `total`, `paymentMethod`, `items` (JSON) |

### CMS (6 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `CmsPage` | Static pages | `title`, `slug` (unique), `content`, `status`, `seoTitle` |
| `CmsBlock` | Content blocks | `identifier` (unique), `title`, `content`, `type` |
| `Banner` | Promotional banners | `title`, `image`, `link`, `position`, `isActive`, `startDate`, `endDate` |
| `Slider` | Image sliders | `name`, `isActive`, `autoPlay`, `interval` |
| `SliderItem` | Slider images | `image`, `title`, `subtitle`, `link`, `sortOrder` |
| `Menu` / `MenuItem` | Navigation menus | `name`, `location`, items with nested children |

### SaaS / Tenant (30 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `Tenant` | Tenant organization | `name`, `slug` (unique), `domain`, `plan`, `status`, `features` (JSON) |
| `TenantUser` | Tenant membership | `tenantId`, `userId`, `role`, `status` |
| `TenantSubscription` | Active subscriptions | `tenantId`, `planId`, `status`, `currentPeriodStart/End` |
| `SubscriptionPlan` | Available plans | `name`, `slug`, `price`, `interval`, `features` (JSON), `limits` (JSON) |
| `SubscriptionInvoice` | Billing invoices | `subscriptionId`, `amount`, `status`, `dueDate` |
| `UsageRecord` | Feature usage | `tenantId`, `feature`, `quantity`, `period` |
| `TenantThemeConfig` | Theme customization | `tenantId`, `header`, `footer`, `homepage`, `colors`, `fonts` (all JSON) |
| `Theme` | Theme templates | `name`, `slug`, `preview`, `config` (JSON) |
| `TenantAnalytic` | Tenant analytics | `tenantId`, `metric`, `value`, `date` |
| `CohortData` | Cohort analysis | `tenantId`, `cohortDate`, `period`, `retentionRate` |
| `ConversionFunnel` | Funnel tracking | `tenantId`, `steps` (JSON), `conversionRate` |
| `ApiKey` | API key management | `key` (unique), `name`, `permissions` (JSON), `expiresAt` |
| `Webhook` | Webhook config | `url`, `events` (JSON), `secret`, `isActive` |
| `WebhookDelivery` | Delivery logs | `webhookId`, `event`, `statusCode`, `response`, `duration` |
| `Plugin` | Plugin registry | `slug` (unique), `name`, `version`, `manifest` (JSON), `monetization` |
| `TenantPlugin` | Installed plugins | `tenantId`, `pluginId`, `status`, `config` (JSON) |
| `SearchConfig` | Search settings | `tenantId`, `engine`, `config` (JSON) |
| `SearchQuery` | Search analytics | `tenantId`, `query`, `resultsCount`, `clickThrough` |
| `Currency` | Currency list | `code` (unique), `name`, `symbol`, `exchangeRate` |
| `Language` | Language list | `code` (unique), `name`, `direction` |
| `Translation` | i18n strings | `languageCode`, `key`, `value` |
| `TaxRule` | Tax rules | `name`, `country`, `rate`, `region` |
| `GeoPricingRule` | Geo-based pricing | `country`, `adjustmentType`, `adjustmentValue` |
| `SsoConnection` | SSO config | `provider`, `config` (JSON), `domain` |
| `FraudRule` | Fraud detection | `name`, `type`, `conditions` (JSON), `action` |
| `FraudEvent` | Fraud incidents | `ruleId`, `severity`, `details` (JSON) |
| `BotProtectionConfig` | Bot protection | `tenantId`, `enabled`, `challengeType`, `whitelist` (JSON) |
| `ErrorLog` | Error tracking | `service`, `level`, `message`, `stack`, `fingerprint` |
| `PerformanceMetric` | Performance data | `service`, `metric`, `value`, `tags` (JSON) |
| `HealthCheck` | Health status | `service`, `status`, `latencyMs`, `details` (JSON) |
| `Report` | Report templates | `name`, `type`, `config` (JSON), `schedule` |
| `AiModel` | AI model config | `name`, `type`, `version`, `config` (JSON) |
| `AiRecommendation` | AI suggestions | `type`, `score`, `data` (JSON) |
| `CustomerSegment` | Customer groups | `name`, `criteria` (JSON), `size` |
| `DynamicPricingRule` | Dynamic pricing | `name`, `conditions` (JSON), `adjustmentType`, `adjustmentValue` |

### Blog & Content (3 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `BlogCategory` | Blog categories | `name`, `slug` (unique) |
| `BlogPost` | Blog posts | `title`, `slug` (unique), `content`, `status`, `seoTitle` |
| `BlogComment` | Post comments | `content`, `status`, `authorName` |

### Communication (5 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `MessageChannel` | Chat channels | `name`, `type`, `members` (JSON) |
| `ChannelMember` | Channel membership | `channelId`, `userId`, `role` |
| `ChannelMessage` | Chat messages | `channelId`, `userId`, `content`, `type` |
| `VideoMeeting` | Video meetings | `title`, `meetingUrl`, `scheduledAt`, `status` |
| `Announcement` | Announcements | `title`, `content`, `priority`, `targetAudience` |

### Support (5 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `SupportTicket` | Support tickets | `subject`, `status`, `priority`, `category` |
| `TicketReply` | Ticket replies | `content`, `isStaffReply` |
| `Faq` | FAQ entries | `question`, `answer`, `category`, `sortOrder` |
| `KnowledgeBaseArticle` | KB articles | `title`, `slug` (unique), `content`, `category`, `views` |
| `ChatConversation` / `ChatMessage` | Live chat | Conversation with messages |

### Marketing (7 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `Referral` | Referral tracking | `code`, `referredId`, `status`, `reward` |
| `LoyaltyTransaction` | Loyalty points | `type`, `points`, `description` |
| `Affiliate` | Affiliate program | `code` (unique), `commissionRate`, `status` |
| `AffiliateClick` | Click tracking | `affiliateId`, `ip`, `referrer` |
| `AffiliateCommission` | Commission tracking | `affiliateId`, `orderId`, `amount`, `status` |
| `EmailCampaign` | Email campaigns | `name`, `subject`, `content`, `status`, `scheduledAt` |
| `EmailCampaignLog` | Send logs | `campaignId`, `recipientEmail`, `status`, `openedAt` |

### AI & Copilot (5 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `AiGenerationLog` | AI generation audit | `type`, `input`, `output`, `model`, `tokensUsed` |
| `AiCopilotConversation` | Copilot sessions | `userId`, `title`, `status` |
| `AiCopilotMessage` | Copilot messages | `conversationId`, `role`, `content` |
| `AiInsight` | AI-generated insights | `type`, `title`, `description`, `confidence`, `data` (JSON) |
| `AiAgent` / `AiAgentInstallation` | AI agent marketplace | Agent definition and tenant installations |

### Workflow (3 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `Workflow` | Workflow definitions | `name`, `triggerType`, `triggerConfig` (JSON), `isActive` |
| `WorkflowStep` | Workflow steps | `workflowId`, `type`, `config` (JSON), `order` |
| `WorkflowExecution` | Execution records | `workflowId`, `status`, `currentStep`, `context` (JSON) |

### DMS (5 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `DmsFolder` | Folder structure | `name`, `parentId`, `path` |
| `DmsFile` | File records | `name`, `path`, `mimeType`, `size`, `version` |
| `DmsFileVersion` | Version history | `fileId`, `version`, `path`, `uploadedBy` |
| `DmsApproval` | File approvals | `fileId`, `status`, `approvedBy`, `comments` |

### Blockchain (3 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `DigitalCertificate` | Blockchain certs | `certificateId`, `blockchainTxId`, `metadata` (JSON) |
| `SupplyChainVerification` | Supply chain | `productId`, `step`, `verified`, `txId` |
| `RegionalCompliance` | Compliance records | `region`, `regulation`, `status`, `data` (JSON) |
| `DataProcessingRecord` | GDPR records | `purpose`, `legalBasis`, `dataCategories` (JSON) |

### DevOps (4 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `DeploymentRecord` | Deployment log | `version`, `environment`, `status`, `deployedBy` |
| `InfrastructureConfig` | Infra config | `environment`, `config` (JSON) |
| `ScalingPolicy` | Auto-scaling rules | `name`, `metric`, `threshold`, `action` |
| `DisasterRecoveryPlan` | DR plans | `name`, `rpo`, `rto`, `steps` (JSON) |

### Observability (4 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `SecurityDashboard` | Security overview | `tenantId`, `riskScore`, `threats` (JSON) |
| `UserRiskScore` | User risk | `userId`, `score`, `factors` (JSON) |
| `DeviceTrust` | Device trust | `fingerprint`, `trustLevel`, `lastSeen` |
| `SessionMonitor` | Session monitoring | `userId`, `ip`, `country`, `isAnomalous` |

### Data Lake (3 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `EventStream` | Raw event stream | `eventType`, `payload` (JSON), `source`, `timestamp` |
| `DataWarehouseQuery` | Analytical queries | `name`, `sql`, `schedule`, `lastRun` |
| `CustomerDataPlatform` | CDP profiles | `userId`, `segments` (JSON), `attributes` (JSON) |

### Marketplace (4 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `MarketplaceExtension` | Extension registry | `slug`, `name`, `version`, `category`, `manifest` (JSON) |
| `MarketplaceReview` | Extension reviews | `extensionId`, `rating`, `comment` |
| `MarketplaceInstallation` | Installation tracking | `extensionId`, `tenantId`, `status` |
| `Partner` | Partner program | `name`, `type`, `status`, `commission` |

### Omnichannel (4 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `ChannelIntegration` | Sales channels | `name`, `type`, `config` (JSON), `isActive` |
| `ChannelSyncLog` | Sync history | `integrationId`, `status`, `recordsProcessed` |
| `ChannelProduct` | Channel listings | `integrationId`, `productId`, `channelProductId` |

### System (5 models)

| Model | Purpose | Key Fields |
|-------|---------|------------|
| `Setting` | Platform settings | `key`, `value`, `group`, `type` |
| `Notification` | User notifications | `userId`, `type`, `title`, `message`, `isRead` |
| `PushSubscription` | Push subscriptions | `userId`, `endpoint`, `keys` (JSON) |
| `PageView` | Page analytics | `path`, `referrer`, `userAgent`, `ip` |
| `ActivityLog` | Activity audit | `userId`, `action`, `entity`, `details` (JSON) |
| `AuditLog` | System audit | `userId`, `action`, `entity`, `changes` (JSON) |
| `SecurityEvent` | Security audit | `userId`, `type`, `ip`, `userAgent`, `details` (JSON) |
| `NewsletterSubscriber` | Newsletter | `email` (unique), `isActive` |

---

## Entity Relationships

### Core Relationship Map

```mermaid
erDiagram
    User ||--o{ Order : "places"
    User ||--o{ Review : "writes"
    User ||--o{ CartItem : "has"
    User ||--o{ WishlistItem : "has"
    User ||--o{ Address : "has"
    User ||--o{ Notification : "receives"
    User ||--o| VendorProfile : "owns"
    User ||--o{ SupportTicket : "creates"
    User ||--o{ Account : "has"

    Product ||--o{ OrderItem : "included in"
    Product ||--o{ Review : "reviewed by"
    Product ||--o{ CartItem : "added to cart"
    Product ||--o{ WishlistItem : "wishlisted"
    Product }o--|| Category : "belongs to"
    Product }o--|| Brand : "made by"
    Product ||--o{ ProductVariation : "has"
    Product ||--o{ ProductAttribute : "has"
    Product }o--|| VendorProfile : "sold by"

    Order ||--o{ OrderItem : "contains"
    Order ||--o{ OrderStatusHistory : "tracked by"
    Order ||--o{ Shipment : "shipped via"
    Order ||--o{ PaymentTransaction : "paid with"
    Order ||--o{ Refund : "refunded"

    Tenant ||--o{ TenantUser : "has"
    Tenant ||--o{ TenantSubscription : "subscribes"
    Tenant ||--o{ TenantThemeConfig : "customized"
    Tenant ||--o{ TenantPlugin : "installed"
    Tenant ||--o{ TenantAnalytic : "tracked"

    TenantSubscription }o--|| SubscriptionPlan : "on plan"

    Warehouse ||--o{ InventoryLog : "logs"
    Warehouse ||--o{ BinLocation : "has"
    Warehouse ||--o{ StockTransfer : "transfers"

    CrmContact ||--o{ CrmDeal : "has"
    CrmContact ||--o{ CrmActivity : "has"
    CrmContact ||--o{ CrmTask : "has"
    CrmContact ||--o{ CrmCommunication : "has"

    Webhook ||--o{ WebhookDelivery : "delivers"
    Plugin ||--o{ TenantPlugin : "installed as"
```

---

## Indexing Strategy

### Primary Keys
All models use `@id @default(cuid())` generating unique, collision-resistant identifiers.

### Unique Constraints

| Model | Unique Field | Purpose |
|-------|-------------|---------|
| `User` | `email` | Login identifier |
| `User` | `referralCode` | Referral tracking |
| `Product` | `slug` | SEO-friendly URL |
| `Category` | `slug` | SEO-friendly URL |
| `Brand` | `slug` | SEO-friendly URL |
| `VendorProfile` | `storeName` | Unique store name |
| `Order` | `orderNumber` | Order reference |
| `Coupon` | `code` | Coupon redemption |
| `GiftCard` | `code` | Card redemption |
| `Tenant` | `slug`, `domain` | Tenant resolution |
| `ApiKey` | `key` | API authentication |
| `Plugin` | `slug` | Plugin identity |
| `SubscriptionPlan` | `slug` | Plan identity |
| `Currency` | `code` | ISO currency |
| `Language` | `code` | ISO language |
| `CmsPage` | `slug` | Page URL |
| `CmsBlock` | `identifier` | Block reference |
| `KnowledgeBaseArticle` | `slug` | Article URL |
| `BlogPost` | `slug` | Post URL |
| `BlogCategory` | `slug` | Category URL |
| `Affiliate` | `code` | Affiliate tracking |
| `Setting` | `key` | Setting lookup |

### Recommended Production Indexes (PostgreSQL)

```sql
-- User lookups
CREATE INDEX idx_user_role ON "User"(role);
CREATE INDEX idx_user_status ON "User"(status);
CREATE INDEX idx_user_created ON "User"("createdAt");

-- Product search
CREATE INDEX idx_product_status ON "Product"(status);
CREATE INDEX idx_product_category ON "Product"("categoryId");
CREATE INDEX idx_product_brand ON "Product"("brandId");
CREATE INDEX idx_product_vendor ON "Product"("vendorId");
CREATE INDEX idx_product_price ON "Product"(price);
CREATE INDEX idx_product_created ON "Product"("createdAt");
CREATE INDEX idx_product_fts ON "Product" USING gin(to_tsvector('english', name || ' ' || "seoDescription"));

-- Order queries
CREATE INDEX idx_order_user ON "Order"("userId");
CREATE INDEX idx_order_status ON "Order"(status);
CREATE INDEX idx_order_created ON "Order"("createdAt");
CREATE INDEX idx_order_tenant ON "Order"("tenantId");

-- Inventory
CREATE INDEX idx_inventory_product ON "InventoryLog"("productId");
CREATE INDEX idx_inventory_warehouse ON "InventoryLog"("warehouseId");
CREATE INDEX idx_inventory_created ON "InventoryLog"("createdAt");

-- Tenant isolation
CREATE INDEX idx_tenant_user_tenant ON "TenantUser"("tenantId");
CREATE INDEX idx_tenant_user_user ON "TenantUser"("userId");

-- Webhook delivery
CREATE INDEX idx_webhook_delivery ON "WebhookDelivery"("webhookId", "createdAt");

-- Audit log
CREATE INDEX idx_audit_user ON "AuditLog"("userId", "createdAt");
CREATE INDEX idx_audit_entity ON "AuditLog"("entity", "entityId");

-- Search analytics
CREATE INDEX idx_search_tenant ON "SearchQuery"("tenantId", "createdAt");

-- Event stream
CREATE INDEX idx_event_timestamp ON "EventStream"("timestamp");
CREATE INDEX idx_event_type ON "EventStream"("eventType");
```

---

## Migration Procedures

### Development Workflow

```bash
# 1. Modify schema in prisma/schema.prisma
# 2. Create migration
npx prisma migrate dev --name descriptive_name

# 3. Generate Prisma Client
npx prisma generate

# 4. Apply to development database
npx prisma db push
```

### Production Migration

```bash
# Migrations run automatically in Kubernetes init container:
# initContainers:
#   - name: db-migrate
#     command: ["npx", "prisma", "migrate", "deploy"]

# Manual production migration:
npx prisma migrate deploy
```

### Migration Best Practices

| Practice | Detail |
|----------|--------|
| **Non-breaking changes** | Add new columns as nullable or with defaults |
| **Rename strategy** | Add new column → Migrate data → Drop old column (3 deployments) |
| **Data migration** | Use Prisma seed scripts for complex data transformations |
| **Rollback** | Keep migration SQL for manual rollback; Prisma doesn't auto-rollback |
| **Testing** | Test all migrations against production-like data volume |
| **Zero-downtime** | Deploy compatible code first, then migrate, then deploy new code |

### Migration Checklist

- [ ] Schema changes reviewed by team
- [ ] Migration tested locally with `prisma migrate dev`
- [ ] Migration tested against staging database
- [ ] Data migration script ready (if needed)
- [ ] Rollback plan documented
- [ ] Application code is backward-compatible
- [ ] Init container will run migration before app starts

---

## Connection Pooling

### Configuration

| Parameter | Value | Description |
|-----------|-------|-------------|
| `connection_limit` | 20 | Max Prisma connections |
| `pool_timeout` | 10 | Seconds to wait for available connection |

### Connection URL Format

```
postgresql://user:password@host:5432/database?connection_limit=20&pool_timeout=10
```

### Production Connection Architecture

```mermaid
graph LR
    subgraph "Application Pods (3-20)"
        P1["Pod 1<br/>20 connections"]
        P2["Pod 2<br/>20 connections"]
        P3["Pod 3<br/>20 connections"]
    end

    subgraph "AWS RDS PostgreSQL"
        PG["Primary<br/>max_connections=200"]
        R1["Read Replica 1"]
        R2["Read Replica 2"]
    end

    P1 --> PG
    P2 --> PG
    P3 --> PG
    PG --> R1
    PG --> R2
```

### Pool Sizing Guidelines

| Metric | Formula | Example |
|--------|---------|---------|
| Total connections | Pods × connection_limit | 5 pods × 20 = 100 |
| Safety margin | max_connections - total - 10 | 200 - 100 - 10 = 90 |
| Max pods | (max_connections - 10) / connection_limit | (200-10) / 20 = 9.5 → 9 pods |

---

## Multi-Tenant Data Isolation

### Isolation Strategy

CommerceOS uses **shared database, shared schema** isolation with tenant-scoped queries:

```mermaid
graph TB
    subgraph "Shared Database"
        T1["Tenant A Orders"]
        T2["Tenant B Orders"]
        T3["Tenant C Orders"]
    end

    subgraph "Query Isolation"
        Q1["SELECT * FROM Order<br/>WHERE tenantId = 'A'"]
        Q2["SELECT * FROM Order<br/>WHERE tenantId = 'B'"]
        Q3["SELECT * FROM Order<br/>WHERE tenantId = 'C'"]
    end

    Q1 --> T1
    Q2 --> T2
    Q3 --> T3
```

### Tenant Context Propagation

1. **API Key Resolution**: API key → tenantId
2. **Domain Resolution**: Custom domain or subdomain → tenantId
3. **User Session**: Authenticated user → tenantId via TenantUser
4. **Query Scoping**: All Prisma queries include `where: { tenantId }` filter

### Data Isolation Enforcement

| Layer | Mechanism |
|-------|-----------|
| **API Routes** | Extract tenantId from auth context or API key |
| **Prisma Queries** | Always include `tenantId` in `where` clause |
| **Event Bus** | All events carry `tenantId` in payload |
| **Cache** | Cache keys include tenant prefix: `tenant:{id}:product:slug` |
| **Webhooks** | Only dispatch to tenant-registered webhooks |
| **Search** | Search queries scoped to tenant's product catalog |

---

## Read Replica Strategy

### Architecture

```mermaid
graph TB
    subgraph "US East - Primary"
        PG_Primary["RDS Primary<br/>Read/Write"]
        PG_Replica1["Read Replica 1<br/>Read-only"]
        PG_Replica2["Read Replica 2<br/>Read-only"]
    end

    subgraph "EU West - Secondary"
        EU_Primary["RDS Primary<br/>Read/Write (EU data)"]
        EU_Replica["Read Replica<br/>Read-only"]
    end

    subgraph "AP Southeast - Tertiary"
        AP_Primary["RDS Primary<br/>Read/Write (AP data)"]
        AP_Replica["Read Replica<br/>Read-only"]
    end

    PG_Primary -->|"Async Replication"| PG_Replica1
    PG_Primary -->|"Async Replication"| PG_Replica2
    PG_Primary -->|"DMS CDC"| EU_Primary
    PG_Primary -->|"DMS CDC"| AP_Primary
```

### Read Routing Strategy

| Operation Type | Target | Reason |
|---------------|--------|--------|
| **Writes** (INSERT, UPDATE, DELETE) | Primary | Strong consistency |
| **Critical reads** (auth, payment) | Primary | Must be up-to-date |
| **Product catalog** | Read replica | Tolerates ~1s lag |
| **Analytics** | Read replica | No real-time requirement |
| **Search** | Read replica | Eventual consistency acceptable |
| **Reports** | Read replica | Historical data only |

### Replication Configuration

| Parameter | Value |
|-----------|-------|
| **Replication mode** | Semi-synchronous (same region) |
| **Cross-region** | Asynchronous via DMS CDC |
| **Max lag alert** | 5 seconds |
| **Consistency checks** | Every 6 hours |
| **Replicated tables** | User, Product, Category, Brand, Vendor, Coupon (global) |
| **Regional tables** | Order, OrderItem, Payment, Cart (regional with analytics summary) |
