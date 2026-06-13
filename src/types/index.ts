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
  loyaltyPoints: number;
  status?: string;
  twoFactorEnabled?: boolean;
  emailVerified?: boolean;
  emailVerifiedAt?: string | null;
  lastLoginAt?: string | null;
  loginCount?: number;
  referralCode?: string | null;
  vendorProfile?: VendorProfile;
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
  isActive: boolean;
  createdAt: string;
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
  product?: Product;
  warehouse?: Warehouse;
  createdAt: string;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  type: string;
  quantity: number;
  reason: string;
  notes: string | null;
  performedBy: string | null;
  product?: Product;
  createdAt: string;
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
  createdAt: string;
}

export interface PurchaseOrderItem {
  id: string;
  purchaseOrderId: string;
  productId: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  receivedQty: number;
  product?: Product;
}

export interface StockAlert {
  id: string;
  product: Product;
  currentStock: number;
  threshold: number;
  severity: 'critical' | 'low' | 'warning';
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
