// ============ CORE TYPES ============

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDesc: string | null;
  sku: string;
  barcode: string | null;
  price: number;
  comparePrice: number | null;
  costPrice: number | null;
  images: string[];
  mainImage: string | null;
  stock: number;
  lowStockThreshold: number;
  manageStock: boolean;
  weight: number | null;
  dimensions: Record<string, number> | null;
  type: string;
  tags: string[];
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  categoryId: string | null;
  brandId: string | null;
  vendorId: string | null;
  warehouseId: string | null;
  variations: ProductVariation[];
  attributes: ProductAttribute[];
  reviews: Review[];
  category?: Category;
  brand?: Brand;
  vendor?: VendorProfile;
  flashDeal?: FlashDeal;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariation {
  id: string;
  sku: string;
  price: number;
  comparePrice: number | null;
  stock: number;
  attributes: Record<string, string>;
  image: string | null;
  isActive: boolean;
}

export interface ProductAttribute {
  id: string;
  name: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  _count?: { products: number };
  children?: Category[];
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  description: string | null;
  isActive: boolean;
  _count?: { products: number };
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title: string | null;
  comment: string;
  images: string[];
  isVerified: boolean;
  isApproved: boolean;
  helpfulCount: number;
  aiSentiment?: string | null;
  aiSummary?: string | null;
  user?: { id: string; name: string | null; avatar: string | null };
  createdAt: string;
}

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  variationId: string | null;
  quantity: number;
  product: Product;
  variation: ProductVariation | null;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  product: Product;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  status: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  totalAmount: number;
  currency: string;
  shippingMethod: string | null;
  trackingNumber: string | null;
  paymentMethod: string | null;
  paymentStatus: string;
  billingAddress: any;
  shippingAddress: any;
  couponCode: string | null;
  items: OrderItem[];
  statusHistory: OrderStatusHistory[];
  shipment?: Shipment;
  payment?: PaymentTransaction;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  variationId: string | null;
  productName: string;
  productSku: string;
  productImage: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  attributes: string | null;
  vendorId?: string | null;
  commissionRate?: number | null;
  vendorEarnings?: number | null;
}

export interface OrderStatusHistory {
  id: string;
  status: string;
  comment: string | null;
  updatedBy: string | null;
  createdAt: string;
}

export interface FlashDeal {
  id: string;
  productId: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  maxQuantity: number | null;
  soldQuantity: number;
  isActive: boolean;
  product?: Product;
  discountedPrice?: number;
}

export interface Coupon {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  isValid: boolean;
  discountAmount: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  featuredImage: string | null;
  tags: string[];
  status: string;
  viewCount: number;
  author?: { id: string; name: string | null };
  category?: { id: string; name: string };
  publishedAt: string | null;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: string;
  avatar: string | null;
  phone: string | null;
  company?: string | null;
  jobTitle?: string | null;
  department?: string | null;
  bio?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  zipCode?: string | null;
  loyaltyPoints: number;
  status?: string;
  twoFactorEnabled?: boolean;
  emailVerified?: boolean;
  emailVerifiedAt?: string | null;
  lastLoginAt?: string | null;
  lastLoginIp?: string | null;
  lastLoginDevice?: string | null;
  loginCount?: number;
  referralCode?: string | null;
  vendorProfile?: VendorProfile;
  userRoles?: { id: string; role: { id: string; name: string; label: string; color: string } }[];
  createdAt?: string;
}

export interface Address {
  id: string;
  label: string;
  firstName: string;
  lastName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  monthlySales: { month: string; revenue: number; orders: number }[];
  recentOrders: Order[];
  topProducts: { id: string; name: string; sold: number; revenue: number }[];
  ordersByStatus: { status: string; count: number }[];
}

export type ViewMode = 'home' | 'shop' | 'product' | 'cart' | 'checkout' | 'admin' | 'customer' | 'blog' | 'vendor' | 'vendor-panel' | 'support';

// ============ HOMEPAGE TEMPLATE TYPES ============

export type HomepageTemplateId = 'modern-ecommerce' | 'electronics-store' | 'fashion-store' | 'furniture-store' | 'marketplace';

export interface HomepageTemplate {
  id: HomepageTemplateId;
  name: string;
  description: string;
  preview: string;
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
    hero: string;
  };
  features: string[];
}

export interface TestimonialItem {
  id: string;
  name: string;
  avatar: string;
  role: string;
  company: string;
  rating: number;
  comment: string;
}

export interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
  gradient: string;
  image?: string;
}

export const HOMEPAGE_TEMPLATES: HomepageTemplate[] = [
  {
    id: 'modern-ecommerce',
    name: 'Modern eCommerce',
    description: 'Clean, minimalist design with glassmorphism effects and smooth animations. Perfect for general online stores.',
    preview: '🛍️',
    colorScheme: { primary: 'amber', secondary: 'orange', accent: 'emerald', bg: 'white', hero: 'from-amber-600 via-orange-500 to-amber-700' },
    features: ['Glassmorphism cards', 'Animated hero slider', 'Feature strip', 'Product grids', 'Flash deals countdown'],
  },
  {
    id: 'electronics-store',
    name: 'Electronics Store',
    description: 'Dark tech theme with neon accents. Perfect for electronics and gadget stores with a futuristic feel.',
    preview: '💻',
    colorScheme: { primary: 'cyan', secondary: 'blue', accent: 'violet', bg: 'dark', hero: 'from-cyan-900 via-blue-900 to-violet-900' },
    features: ['Dark mode default', 'Neon glow effects', 'Tech product grid', 'Spec highlights', 'Video banner'],
  },
  {
    id: 'fashion-store',
    name: 'Fashion Store',
    description: 'Elegant editorial style with large lifestyle imagery and refined typography. Ideal for fashion brands.',
    preview: '👗',
    colorScheme: { primary: 'rose', secondary: 'pink', accent: 'gold', bg: 'white', hero: 'from-rose-900 via-pink-800 to-rose-950' },
    features: ['Editorial hero', 'Lookbook grid', 'Style categories', 'Trending carousel', 'Designer spotlight'],
  },
  {
    id: 'furniture-store',
    name: 'Furniture Store',
    description: 'Warm, earthy tones with lifestyle photography and spacious layouts. Perfect for home & living stores.',
    preview: '🛋️',
    colorScheme: { primary: 'amber', secondary: 'stone', accent: 'emerald', bg: 'warm', hero: 'from-amber-900 via-stone-800 to-amber-950' },
    features: ['Lifestyle hero', 'Room inspiration', 'Material showcase', 'Comfort highlights', 'Space planner CTA'],
  },
  {
    id: 'marketplace',
    name: 'Multi-Vendor Marketplace',
    description: 'Vibrant, colorful design with vendor-centric features. Ideal for multi-seller marketplaces.',
    preview: '🏪',
    colorScheme: { primary: 'emerald', secondary: 'teal', accent: 'orange', bg: 'white', hero: 'from-emerald-700 via-teal-600 to-cyan-700' },
    features: ['Vendor spotlight', 'Deal zones', 'Category megamenu', 'Seller badges', 'Buyer reviews'],
  },
];

export interface StoreSettings {
  storeName: string;
  storeDescription: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  freeShippingThreshold: number;
}

// ============ VENDOR TYPES ============

export interface VendorProfile {
  id: string;
  userId: string;
  storeName: string;
  storeSlug: string;
  description: string | null;
  logo: string | null;
  banner: string | null;
  phone: string | null;
  address: string | null;
  commissionRate: number;
  balance: number;
  totalEarnings: number;
  status: string;
  rating: number;
  totalReviews: number;
  totalProducts: number;
  totalSales: number;
  verifiedAt: string | null;
  facebook: string | null;
  instagram: string | null;
  website: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VendorWithdrawal {
  id: string;
  vendorId: string;
  amount: number;
  method: string;
  accountInfo: any;
  status: string;
  processedAt: string | null;
  notes: string | null;
  transactionRef: string | null;
  createdAt: string;
}

export interface VendorReview {
  id: string;
  vendorId: string;
  userId: string;
  orderId: string | null;
  rating: number;
  comment: string | null;
  isApproved: boolean;
  createdAt: string;
}

export interface VendorAnalytics {
  totalSales: number;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  topProducts: { id: string; name: string; sold: number; revenue: number }[];
  monthlyEarnings: { month: string; revenue: number; orders: number }[];
  recentOrders: Order[];
}

// ============ INVENTORY TYPES ============

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  phone: string | null;
  email: string | null;
  manager: string | null;
  capacity: number;
  isActive: boolean;
  products?: Product[];
  inventoryLogs?: InventoryLog[];
  _count?: { products: number; inventoryLogs: number };
  createdAt: string;
  updatedAt: string;
}

export interface InventoryLog {
  id: string;
  productId: string;
  warehouseId: string | null;
  type: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string | null;
  referenceId: string | null;
  performedBy: string | null;
  product?: { id: string; name: string; sku: string; mainImage: string | null };
  warehouse?: { id: string; name: string; code: string };
  createdAt: string;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  warehouseId: string | null;
  type: string;
  quantity: number;
  reason: string;
  notes: string | null;
  status: string;
  performedBy: string | null;
  product?: { id: string; name: string; sku: string; mainImage: string | null; stock: number };
  warehouse?: { id: string; name: string; code: string };
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorId: string | null;
  supplierName: string;
  status: string;
  totalAmount: number;
  notes: string | null;
  expectedDate: string | null;
  orderedAt: string | null;
  receivedAt: string | null;
  items: PurchaseOrderItem[];
  _count?: { items: number };
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrderItem {
  id: string;
  purchaseOrderId: string;
  productId: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  receivedQty: number;
  product?: { id: string; name: string; sku: string; mainImage: string | null; stock: number };
}

export interface StockAlert {
  id: string;
  name: string;
  sku: string;
  currentStock: number;
  lowStockThreshold: number;
  deficit: number;
  severity: 'out_of_stock' | 'critical' | 'low';
  category?: { id: string; name: string };
  brand?: { id: string; name: string };
  warehouse?: { id: string; name: string; code: string };
}

// ============ PAYMENT TYPES ============

export interface PaymentTransaction {
  id: string;
  orderId: string | null;
  userId: string | null;
  amount: number;
  currency: string;
  method: string;
  status: string;
  gatewayRef: string | null;
  gatewayData: any;
  paymentDetails: any;
  refundAmount: number;
  refundReason: string | null;
  refundedAt: string | null;
  createdAt: string;
}

export interface PaymentWebhookLog {
  id: string;
  gateway: string;
  eventType: string;
  payload: any;
  processed: boolean;
  error: string | null;
  createdAt: string;
}

// ============ SHIPPING TYPES ============

export interface Shipment {
  id: string;
  orderId: string;
  provider: string | null;
  trackingId: string | null;
  trackingNumber: string | null;
  status: string;
  weight: number | null;
  codAmount: number | null;
  deliveryFee: number | null;
  labelUrl: string | null;
  estimatedDelivery: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  trackingUpdates: ShipmentTrackingUpdate[];
  createdAt: string;
}

export interface ShipmentTrackingUpdate {
  id: string;
  status: string;
  location: string | null;
  description: string | null;
  trackedAt: string;
}

// ============ CMS TYPES ============

export interface CmsPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  template: string;
  metaTitle: string | null;
  metaDescription: string | null;
  isActive: boolean;
  showInMenu: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CmsBlock {
  id: string;
  name: string;
  identifier: string;
  content: string;
  type: string;
  isActive: boolean;
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  image: string;
  link: string | null;
  altText: string | null;
  position: string;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
  sortOrder: number;
  target: string;
  createdAt: string;
}

export interface Slider {
  id: string;
  name: string;
  position: string;
  isActive: boolean;
  autoPlay: boolean;
  interval: number;
  items: SliderItem[];
  createdAt: string;
}

export interface SliderItem {
  id: string;
  sliderId: string;
  image: string;
  title: string | null;
  subtitle: string | null;
  link: string | null;
  altText: string | null;
  sortOrder: number;
  isActive: boolean;
  target: string;
}

export interface Menu {
  id: string;
  name: string;
  location: string;
  isActive: boolean;
  items: MenuItem[];
  createdAt: string;
}

export interface MenuItem {
  id: string;
  menuId: string;
  parentId: string | null;
  label: string;
  url: string | null;
  target: string;
  icon: string | null;
  sortOrder: number;
  isActive: boolean;
  children?: MenuItem[];
}

// ============ MARKETING TYPES ============

export interface Referral {
  id: string;
  referrerId: string;
  referredId: string;
  code: string;
  rewardType: string;
  rewardAmount: number;
  status: string;
  completedAt: string | null;
  referrer?: User;
  referred?: User;
  createdAt: string;
}

export interface LoyaltyTransaction {
  id: string;
  userId: string;
  points: number;
  type: string;
  reason: string;
  referenceId: string | null;
  createdAt: string;
}

export interface Affiliate {
  id: string;
  userId: string;
  code: string;
  commissionRate: number;
  balance: number;
  totalEarnings: number;
  totalClicks: number;
  totalConversions: number;
  status: string;
  createdAt: string;
}

export interface EmailCampaign {
  id: string;
  name: string;
  subject: string;
  body: string;
  type: string;
  status: string;
  targetGroup: string | null;
  scheduledAt: string | null;
  sentAt: string | null;
  totalSent: number;
  totalOpened: number;
  totalClicked: number;
  totalBounced: number;
  createdAt: string;
}

// ============ SUPPORT TYPES ============

export interface SupportTicket {
  id: string;
  userId: string;
  subject: string;
  category: string | null;
  priority: string;
  status: string;
  replies: TicketReply[];
  user?: User;
  createdAt: string;
  updatedAt: string;
}

export interface TicketReply {
  id: string;
  ticketId: string;
  userId: string | null;
  isAdmin: boolean;
  message: string;
  attachments: string[];
  createdAt: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  category: string | null;
  tags: string[];
  viewCount: number;
  helpfulCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface ChatConversation {
  id: string;
  userId: string;
  agentId: string | null;
  status: string;
  subject: string | null;
  messages: ChatMessage[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string | null;
  senderType: string;
  message: string;
  attachments: string[];
  isRead: boolean;
  createdAt: string;
}

// ============ AI TYPES ============

export interface AiGenerationLog {
  id: string;
  userId: string | null;
  type: string;
  input: any;
  output: any;
  model: string | null;
  tokensUsed: number | null;
  cost: number | null;
  createdAt: string;
}

// ============ AUDIT & SECURITY TYPES ============

export interface AuditLog {
  id: string;
  userId: string | null;
  action: string;
  entity: string | null;
  entityId: string | null;
  oldValues: any;
  newValues: any;
  ip: string | null;
  userAgent: string | null;
  user?: User;
  createdAt: string;
}

export interface SecurityEvent {
  id: string;
  type: string;
  severity: string;
  ip: string | null;
  userId: string | null;
  details: any;
  resolved: boolean;
  createdAt: string;
}

// ============ PHASE 6: PRODUCTION LAUNCH & COMMERCIALIZATION ============

export interface PricingPlan {
  id: string;
  name: string;
  displayName: string;
  description: string | null;
  price: number;
  annualPrice: number | null;
  currency: string;
  billingCycle: string;
  trialDays: number;
  features: string; // JSON
  limits: string; // JSON
  addons: string | null; // JSON
  isPublic: boolean;
  sortOrder: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface FeatureGate {
  id: string;
  featureKey: string;
  name: string;
  description: string | null;
  category: string;
  minPlan: string;
  addonsOnly: boolean;
  addonPrice: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionAddOn {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string;
  price: number;
  unit: string;
  limits: string; // JSON
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionCoupon {
  id: string;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  maxRedemptions: number | null;
  redemptionCount: number;
  validFrom: string;
  validUntil: string | null;
  applicablePlans: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AcquisitionChannel {
  id: string;
  name: string;
  type: string;
  source: string | null;
  medium: string | null;
  campaign: string | null;
  visitors: number;
  signups: number;
  conversions: number;
  revenue: number;
  cost: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReferralProgram {
  id: string;
  name: string;
  description: string | null;
  rewardType: string;
  rewardAmount: number;
  rewardCurrency: string;
  maxRewards: number | null;
  isMultiLevel: boolean;
  levels: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OnboardingWizard {
  id: string;
  userId: string;
  tenantId: string | null;
  currentStep: number;
  totalSteps: number;
  storeName: string | null;
  storeCategory: string | null;
  templateId: string | null;
  importedFrom: string | null;
  importStatus: string | null;
  completionScore: number;
  steps: string; // JSON
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SupportSLA {
  id: string;
  planName: string;
  responseTimeHrs: number;
  resolutionTimeHrs: number;
  priority: string;
  channels: string; // JSON
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SupportTicketPhase6 {
  id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  slaDeadline: string | null;
  assignedTo: string | null;
  userId: string;
  tenantId: string | null;
  tags: string | null;
  aiSuggested: boolean;
  aiResponse: string | null;
  satisfaction: number | null;
  firstResponseAt: string | null;
  resolvedAt: string | null;
  replies: TicketReplyPhase6[];
  createdAt: string;
  updatedAt: string;
}

export interface TicketReplyPhase6 {
  id: string;
  ticketId: string;
  userId: string;
  isAgent: boolean;
  content: string;
  attachments: string | null;
  isAiGenerated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeBaseCategoryPhase6 {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  sortOrder: number;
  isActive: boolean;
  articles: KnowledgeBaseArticlePhase6[];
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeBaseArticlePhase6 {
  id: string;
  categoryId: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  authorId: string | null;
  tags: string | null;
  views: number;
  helpfulYes: number;
  helpfulNo: number;
  isPublic: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface SalesLead {
  id: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string | null;
  source: string;
  estimatedValue: number;
  currency: string;
  stage: string;
  probability: number;
  assignedTo: string | null;
  notes: string | null;
  nextFollowUp: string | null;
  lostReason: string | null;
  demoScheduledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SalesCommission {
  id: string;
  userId: string;
  leadId: string | null;
  amount: number;
  currency: string;
  rate: number;
  status: string;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EnterpriseContract {
  id: string;
  leadId: string | null;
  tenantId: string | null;
  contractNumber: string;
  value: number;
  currency: string;
  duration: number;
  startDate: string;
  endDate: string;
  terms: string | null;
  status: string;
  signedBy: string | null;
  signedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceRecord {
  id: string;
  type: string;
  userId: string | null;
  tenantId: string | null;
  status: string;
  details: string | null;
  requestDate: string;
  completionDate: string | null;
  verifiedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CookieConsentRecord {
  id: string;
  userId: string | null;
  sessionId: string | null;
  preferences: string;
  ip: string | null;
  userAgent: string | null;
  consentGiven: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DataExportRequest {
  id: string;
  userId: string;
  type: string;
  format: string;
  status: string;
  downloadUrl: string | null;
  expiresAt: string | null;
  fileSize: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface PrivacyPolicyRecord {
  id: string;
  version: string;
  content: string;
  isActive: boolean;
  effectiveDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface TermsOfServiceRecord {
  id: string;
  version: string;
  content: string;
  isActive: boolean;
  effectiveDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegionConfig {
  id: string;
  regionCode: string;
  regionName: string;
  languages: string;
  currencies: string;
  paymentMethods: string;
  taxEngine: string | null;
  features: string | null;
  complianceRules: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DisasterRecoveryConfig {
  id: string;
  name: string;
  rpo: number;
  rto: number;
  strategy: string;
  backupFrequency: number;
  backupRetention: number;
  lastBackupAt: string | null;
  lastTestAt: string | null;
  testResult: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CircuitBreakerRecord {
  id: string;
  serviceName: string;
  failureThreshold: number;
  resetTimeout: number;
  halfOpenRequests: number;
  state: string;
  failureCount: number;
  successCount: number;
  lastFailureAt: string | null;
  lastStateChange: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RevenueSnapshot {
  id: string;
  date: string;
  mrr: number;
  arr: number;
  newMrr: number;
  expansionMrr: number;
  churnedMrr: number;
  contractionMrr: number;
  totalRevenue: number;
  totalExpenses: number;
  grossMargin: number;
  netMargin: number;
  tenantCount: number;
  activeTenants: number;
  churnRate: number;
  region: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseRecord {
  id: string;
  category: string;
  description: string;
  amount: number;
  currency: string;
  date: string;
  recurring: boolean;
  frequency: string | null;
  vendor: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CohortAnalysis {
  id: string;
  cohortMonth: string;
  cohortSize: number;
  period: number;
  activeUsers: number;
  retentionRate: number;
  revenue: number;
  churned: number;
  createdAt: string;
  updatedAt: string;
}

export interface ActivationFunnelStep {
  id: string;
  stepName: string;
  stepOrder: number;
  users: number;
  dropoff: number;
  conversionRate: number;
  avgTimeToComplete: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface FeatureUsage {
  id: string;
  featureKey: string;
  userId: string | null;
  tenantId: string | null;
  action: string;
  count: number;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface GoLiveChecklist {
  id: string;
  category: string;
  item: string;
  description: string | null;
  status: string;
  validatedAt: string | null;
  validatedBy: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SecurityAuditResult {
  id: string;
  testType: string;
  status: string;
  severity: string | null;
  description: string;
  remediation: string | null;
  testedAt: string | null;
  testedBy: string | null;
  createdAt: string;
  updatedAt: string;
}
