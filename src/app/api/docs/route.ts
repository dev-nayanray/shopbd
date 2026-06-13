import { NextResponse } from 'next/server';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://shopbd.com';

/**
 * OpenAPI 3.0 specification for ShopBD API
 * Full comprehensive documentation of all API endpoints
 */
function generateOpenApiSpec() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'ShopBD eCommerce Platform API',
      description:
        'Comprehensive REST API for ShopBD — Bangladesh\'s leading online shopping platform. Includes product catalog, cart, orders, payments, vendors, blog, CMS, shipping, support, marketing, AI tools, and admin endpoints.',
      version: '1.0.0',
      contact: {
        name: 'ShopBD API Support',
        email: 'api@shopbd.com',
        url: SITE_URL,
      },
      license: {
        name: 'Proprietary',
        url: `${SITE_URL}/page/terms`,
      },
    },
    servers: [
      { url: SITE_URL, description: 'Production' },
      { url: 'http://localhost:3000', description: 'Development' },
    ],
    tags: [
      { name: 'Auth', description: 'Authentication & authorization' },
      { name: 'Products', description: 'Product catalog management' },
      { name: 'Categories', description: 'Product categories' },
      { name: 'Brands', description: 'Brand management' },
      { name: 'Cart', description: 'Shopping cart' },
      { name: 'Wishlist', description: 'Wishlist management' },
      { name: 'Orders', description: 'Order management' },
      { name: 'Payments', description: 'Payment processing' },
      { name: 'Coupons', description: 'Coupon & discount management' },
      { name: 'Reviews', description: 'Product reviews' },
      { name: 'Blog', description: 'Blog posts & categories' },
      { name: 'Vendors', description: 'Vendor management' },
      { name: 'Shipping', description: 'Shipping & tracking' },
      { name: 'Support', description: 'Customer support' },
      { name: 'CMS', description: 'Content management system' },
      { name: 'Newsletter', description: 'Newsletter subscriptions' },
      { name: 'Search', description: 'Search functionality' },
      { name: 'Marketing', description: 'Marketing tools' },
      { name: 'AI', description: 'AI-powered tools' },
      { name: 'Inventory', description: 'Inventory management' },
      { name: 'Admin', description: 'Admin panel endpoints' },
      { name: 'Settings', description: 'Store settings' },
      { name: 'SEO', description: 'SEO & sitemap' },
    ],
    paths: {
      // ======== AUTH ========
      '/api/auth/[...nextauth]': {
        get: {
          tags: ['Auth'],
          summary: 'NextAuth.js endpoint',
          description: 'Handles all NextAuth.js authentication flows (login, logout, callback, etc.)',
          responses: { '200': { description: 'Authentication response' } },
        },
        post: {
          tags: ['Auth'],
          summary: 'NextAuth.js POST endpoint',
          description: 'Handles login, registration, and other auth POST requests',
          responses: { '200': { description: 'Authentication response' } },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['name', 'email', 'password'],
                  properties: {
                    name: { type: 'string', example: 'John Doe' },
                    email: { type: 'string', format: 'email', example: 'john@example.com' },
                    password: { type: 'string', format: 'password', minLength: 8, example: 'password123' },
                    phone: { type: 'string', example: '+8801XXXXXXXXX' },
                    referralCode: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            '201': { description: 'User registered successfully' },
            '400': { description: 'Validation error or email already exists' },
            '429': { description: 'Rate limit exceeded' },
          },
        },
      },
      '/api/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Get current authenticated user',
          security: [{ cookieAuth: [] }],
          responses: {
            '200': { description: 'Current user data', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
            '401': { description: 'Not authenticated' },
          },
        },
      },
      '/api/auth/forgot-password': {
        post: {
          tags: ['Auth'],
          summary: 'Request password reset',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' } } } } },
          },
          responses: { '200': { description: 'Reset email sent if account exists' }, '429': { description: 'Rate limit exceeded' } },
        },
      },
      '/api/auth/reset-password': {
        post: {
          tags: ['Auth'],
          summary: 'Reset password with token',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['token', 'password'], properties: { token: { type: 'string' }, password: { type: 'string', minLength: 8 } } } } },
          },
          responses: { '200': { description: 'Password reset successful' }, '400': { description: 'Invalid or expired token' } },
        },
      },
      '/api/auth/2fa/enable': { post: { tags: ['Auth'], summary: 'Enable two-factor authentication', security: [{ cookieAuth: [] }], responses: { '200': { description: '2FA enabled' }, '401': { description: 'Not authenticated' } } } },
      '/api/auth/2fa/verify': { post: { tags: ['Auth'], summary: 'Verify 2FA code', security: [{ cookieAuth: [] }], responses: { '200': { description: '2FA verified' }, '401': { description: 'Invalid code' } } } },
      '/api/auth/2fa/disable': { post: { tags: ['Auth'], summary: 'Disable two-factor authentication', security: [{ cookieAuth: [] }], responses: { '200': { description: '2FA disabled' }, '401': { description: 'Not authenticated' } } } },

      // ======== PRODUCTS ========
      '/api/products': {
        get: {
          tags: ['Products'],
          summary: 'List products with filters and pagination',
          parameters: [
            { name: 'category', in: 'query', schema: { type: 'string' }, description: 'Category slug' },
            { name: 'brand', in: 'query', schema: { type: 'string' }, description: 'Brand slug' },
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Search query' },
            { name: 'minPrice', in: 'query', schema: { type: 'number' }, description: 'Minimum price' },
            { name: 'maxPrice', in: 'query', schema: { type: 'number' }, description: 'Maximum price' },
            { name: 'sort', in: 'query', schema: { type: 'string', enum: ['newest', 'price_asc', 'price_desc', 'popular'] }, description: 'Sort order' },
            { name: 'featured', in: 'query', schema: { type: 'boolean' }, description: 'Featured products only' },
            { name: 'bestSeller', in: 'query', schema: { type: 'boolean' }, description: 'Best sellers only' },
            { name: 'newArrival', in: 'query', schema: { type: 'boolean' }, description: 'New arrivals only' },
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 12 } },
          ],
          responses: {
            '200': {
              description: 'Paginated product list',
              content: { 'application/json': { schema: { type: 'object', properties: { products: { type: 'array', items: { $ref: '#/components/schemas/Product' } }, pagination: { $ref: '#/components/schemas/Pagination' } } } } },
            },
          },
        },
      },
      '/api/products/{slug}': {
        get: {
          tags: ['Products'],
          summary: 'Get product by slug',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Product details', content: { 'application/json': { schema: { $ref: '#/components/schemas/Product' } } } },
            '404': { description: 'Product not found' },
          },
        },
      },

      // ======== CATEGORIES ========
      '/api/categories': {
        get: {
          tags: ['Categories'],
          summary: 'List all categories',
          responses: { '200': { description: 'Category list', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Category' } } } } } },
        },
      },

      // ======== BRANDS ========
      '/api/brands': {
        get: {
          tags: ['Brands'],
          summary: 'List all brands',
          responses: { '200': { description: 'Brand list', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Brand' } } } } } },
        },
      },

      // ======== CART ========
      '/api/cart': {
        get: {
          tags: ['Cart'],
          summary: 'Get user cart',
          security: [{ cookieAuth: [] }],
          responses: { '200': { description: 'Cart items', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/CartItem' } } } } } },
        },
        post: {
          tags: ['Cart'],
          summary: 'Add item to cart',
          security: [{ cookieAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { type: 'object', required: ['productId', 'quantity'], properties: { productId: { type: 'string' }, variationId: { type: 'string' }, quantity: { type: 'integer', minimum: 1 } } } } },
          },
          responses: { '201': { description: 'Item added to cart' }, '401': { description: 'Not authenticated' } },
        },
      },

      // ======== WISHLIST ========
      '/api/wishlist': {
        get: {
          tags: ['Wishlist'],
          summary: 'Get user wishlist',
          security: [{ cookieAuth: [] }],
          responses: { '200': { description: 'Wishlist items' } },
        },
        post: {
          tags: ['Wishlist'],
          summary: 'Toggle wishlist item',
          security: [{ cookieAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['productId'], properties: { productId: { type: 'string' } } } } } },
          responses: { '200': { description: 'Wishlist toggled' } },
        },
      },

      // ======== ORDERS ========
      '/api/orders': {
        get: {
          tags: ['Orders'],
          summary: 'List user orders',
          security: [{ cookieAuth: [] }],
          responses: { '200': { description: 'Order list', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Order' } } } } } },
        },
        post: {
          tags: ['Orders'],
          summary: 'Create a new order',
          security: [{ cookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['shippingMethod', 'billingAddress', 'shippingAddress'],
                  properties: {
                    shippingMethod: { type: 'string' },
                    paymentMethod: { type: 'string', enum: ['cod', 'bkash', 'nagad', 'stripe', 'paypal', 'sslcommerz'] },
                    billingAddress: { type: 'object' },
                    shippingAddress: { type: 'object' },
                    couponCode: { type: 'string' },
                    customerNotes: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: { '201': { description: 'Order created' }, '400': { description: 'Validation error' }, '401': { description: 'Not authenticated' } },
        },
      },
      '/api/orders/{id}': {
        get: {
          tags: ['Orders'],
          summary: 'Get order by ID',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Order details' }, '404': { description: 'Order not found' } },
        },
      },

      // ======== PAYMENTS ========
      '/api/payments/create': {
        post: {
          tags: ['Payments'],
          summary: 'Create a payment',
          security: [{ cookieAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['orderId', 'method'], properties: { orderId: { type: 'string' }, method: { type: 'string' }, amount: { type: 'number' } } } } } },
          responses: { '200': { description: 'Payment initiated' }, '400': { description: 'Payment creation failed' } },
        },
      },
      '/api/payments/verify': {
        post: {
          tags: ['Payments'],
          summary: 'Verify payment',
          security: [{ cookieAuth: [] }],
          responses: { '200': { description: 'Payment verified' } },
        },
      },
      '/api/payments/stripe': { post: { tags: ['Payments'], summary: 'Stripe payment endpoint', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Stripe session created' } } } },
      '/api/payments/paypal': { post: { tags: ['Payments'], summary: 'PayPal payment endpoint', security: [{ cookieAuth: [] }], responses: { '200': { description: 'PayPal order created' } } } },
      '/api/payments/bkash': { post: { tags: ['Payments'], summary: 'bKash payment endpoint', security: [{ cookieAuth: [] }], responses: { '200': { description: 'bKash payment initiated' } } } },
      '/api/payments/nagad': { post: { tags: ['Payments'], summary: 'Nagad payment endpoint', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Nagad payment initiated' } } } },
      '/api/payments/sslcommerz': { post: { tags: ['Payments'], summary: 'SSLCommerz payment endpoint', security: [{ cookieAuth: [] }], responses: { '200': { description: 'SSLCommerz session created' } } } },
      '/api/payments/refund': { post: { tags: ['Payments'], summary: 'Process refund', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Refund processed' } } } },
      '/api/payments/transactions': { get: { tags: ['Payments'], summary: 'List payment transactions', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Transaction list' } } } },
      '/api/payments/webhook/{gateway}': { post: { tags: ['Payments'], summary: 'Payment gateway webhook', description: 'Webhook endpoint for payment gateways to send notifications', parameters: [{ name: 'gateway', in: 'path', required: true, schema: { type: 'string', enum: ['stripe', 'paypal', 'bkash', 'nagad', 'sslcommerz'] } }], responses: { '200': { description: 'Webhook processed' } } } },

      // ======== COUPONS ========
      '/api/coupons/verify': {
        post: {
          tags: ['Coupons'],
          summary: 'Verify a coupon code',
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['code'], properties: { code: { type: 'string' }, cartTotal: { type: 'number' } } } } } },
          responses: { '200': { description: 'Coupon verified', content: { 'application/json': { schema: { $ref: '#/components/schemas/Coupon' } } } }, '400': { description: 'Invalid coupon' } },
        },
      },

      // ======== REVIEWS ========
      '/api/reviews': {
        get: {
          tags: ['Reviews'],
          summary: 'List reviews',
          parameters: [{ name: 'productId', in: 'query', schema: { type: 'string' } }, { name: 'approved', in: 'query', schema: { type: 'boolean' } }],
          responses: { '200': { description: 'Review list' } },
        },
        post: {
          tags: ['Reviews'],
          summary: 'Submit a product review',
          security: [{ cookieAuth: [] }],
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['productId', 'rating', 'comment'], properties: { productId: { type: 'string' }, rating: { type: 'integer', minimum: 1, maximum: 5 }, title: { type: 'string' }, comment: { type: 'string' }, images: { type: 'array', items: { type: 'string' } } } } } } },
          responses: { '201': { description: 'Review submitted' }, '400': { description: 'Validation error' } },
        },
      },

      // ======== FLASH DEALS ========
      '/api/flash-deals': {
        get: {
          tags: ['Products'],
          summary: 'Get active flash deals',
          responses: { '200': { description: 'Active flash deals', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/FlashDeal' } } } } } },
        },
      },

      // ======== BLOG ========
      '/api/blog': {
        get: {
          tags: ['Blog'],
          summary: 'List blog posts',
          parameters: [{ name: 'page', in: 'query', schema: { type: 'integer', default: 1 } }, { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } }, { name: 'category', in: 'query', schema: { type: 'string' } }, { name: 'search', in: 'query', schema: { type: 'string' } }],
          responses: { '200': { description: 'Blog post list' } },
        },
      },

      // ======== VENDORS ========
      '/api/vendors': {
        get: {
          tags: ['Vendors'],
          summary: 'List vendors',
          responses: { '200': { description: 'Vendor list' } },
        },
      },
      '/api/vendors/{id}': {
        get: {
          tags: ['Vendors'],
          summary: 'Get vendor by ID',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Vendor details' }, '404': { description: 'Vendor not found' } },
        },
      },
      '/api/vendors/{id}/products': {
        get: {
          tags: ['Vendors'],
          summary: 'Get vendor products',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Vendor product list' } },
        },
      },
      '/api/vendors/{id}/earnings': {
        get: { tags: ['Vendors'], summary: 'Get vendor earnings', security: [{ cookieAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Earnings data' } } },
      },
      '/api/vendors/{id}/withdrawals': {
        get: { tags: ['Vendors'], summary: 'Get vendor withdrawals', security: [{ cookieAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Withdrawals list' } } },
        post: { tags: ['Vendors'], summary: 'Create withdrawal request', security: [{ cookieAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '201': { description: 'Withdrawal created' } } },
      },
      '/api/vendors/{id}/analytics': {
        get: { tags: ['Vendors'], summary: 'Get vendor analytics', security: [{ cookieAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Analytics data' } } },
      },
      '/api/vendors/{id}/reviews': {
        get: { tags: ['Vendors'], summary: 'Get vendor reviews', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Vendor reviews' } } },
      },
      '/api/vendors/{id}/approve': {
        post: { tags: ['Vendors'], summary: 'Approve vendor', security: [{ cookieAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Vendor approved' } } },
      },

      // ======== SHIPPING ========
      '/api/shipping/create': { post: { tags: ['Shipping'], summary: 'Create shipment', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Shipment created' } } } },
      '/api/shipping/track/{trackingNumber}': { get: { tags: ['Shipping'], summary: 'Track shipment', parameters: [{ name: 'trackingNumber', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Tracking info' } } } },
      '/api/shipping/pathao': { post: { tags: ['Shipping'], summary: 'Pathao shipping API', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Pathao response' } } } },
      '/api/shipping/steadfast': { post: { tags: ['Shipping'], summary: 'Steadfast shipping API', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Steadfast response' } } } },
      '/api/shipping/redx': { post: { tags: ['Shipping'], summary: 'RedX shipping API', security: [{ cookieAuth: [] }], responses: { '200': { description: 'RedX response' } } } },
      '/api/shipping/label/{orderId}': { get: { tags: ['Shipping'], summary: 'Get shipping label', security: [{ cookieAuth: [] }], parameters: [{ name: 'orderId', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Shipping label' } } } },

      // ======== SUPPORT ========
      '/api/support/tickets': {
        get: { tags: ['Support'], summary: 'List support tickets', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Ticket list' } } },
        post: { tags: ['Support'], summary: 'Create support ticket', security: [{ cookieAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['subject', 'category', 'priority'], properties: { subject: { type: 'string' }, category: { type: 'string' }, priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] }, message: { type: 'string' } } } } } }, responses: { '201': { description: 'Ticket created' } } },
      },
      '/api/support/tickets/{id}': { get: { tags: ['Support'], summary: 'Get ticket details', security: [{ cookieAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Ticket details' } } } },
      '/api/support/tickets/{id}/replies': { get: { tags: ['Support'], summary: 'Get ticket replies', security: [{ cookieAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Replies list' } } }, post: { tags: ['Support'], summary: 'Reply to ticket', security: [{ cookieAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '201': { description: 'Reply created' } } } },
      '/api/support/faq': { get: { tags: ['Support'], summary: 'Get FAQs', responses: { '200': { description: 'FAQ list' } } } },
      '/api/support/knowledge-base': { get: { tags: ['Support'], summary: 'List knowledge base articles', responses: { '200': { description: 'Article list' } } } },
      '/api/support/knowledge-base/{slug}': { get: { tags: ['Support'], summary: 'Get article by slug', parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Article details' } } } },
      '/api/support/chat': { get: { tags: ['Support'], summary: 'Get chat conversations', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Conversations list' } } } },
      '/api/support/chat/{id}/messages': { get: { tags: ['Support'], summary: 'Get chat messages', security: [{ cookieAuth: [] }], parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Messages list' } } } },

      // ======== CMS ========
      '/api/cms/pages': { get: { tags: ['CMS'], summary: 'List CMS pages', responses: { '200': { description: 'CMS pages list' } } } },
      '/api/cms/pages/{id}': { get: { tags: ['CMS'], summary: 'Get CMS page', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'CMS page details' } } } },
      '/api/cms/banners': { get: { tags: ['CMS'], summary: 'List banners', responses: { '200': { description: 'Banner list' } } } },
      '/api/cms/sliders': { get: { tags: ['CMS'], summary: 'List sliders', responses: { '200': { description: 'Slider list' } } } },
      '/api/cms/menus': { get: { tags: ['CMS'], summary: 'List menus', responses: { '200': { description: 'Menu list' } } } },
      '/api/cms/blocks': { get: { tags: ['CMS'], summary: 'List content blocks', responses: { '200': { description: 'Block list' } } } },

      // ======== NEWSLETTER ========
      '/api/newsletter': {
        post: {
          tags: ['Newsletter'],
          summary: 'Subscribe to newsletter',
          requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email'], properties: { email: { type: 'string', format: 'email' }, source: { type: 'string' } } } } } },
          responses: { '201': { description: 'Subscribed successfully' }, '400': { description: 'Invalid email or already subscribed' } },
        },
      },

      // ======== SEARCH ========
      '/api/search': {
        get: {
          tags: ['Search'],
          summary: 'Search products, categories, brands',
          parameters: [
            { name: 'q', in: 'query', required: true, schema: { type: 'string' }, description: 'Search query' },
            { name: 'type', in: 'query', schema: { type: 'string', enum: ['all', 'products', 'categories', 'brands'] }, description: 'Search scope' },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          ],
          responses: { '200': { description: 'Search results' } },
        },
      },

      // ======== MARKETING ========
      '/api/marketing/loyalty': { get: { tags: ['Marketing'], summary: 'Get loyalty points', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Loyalty data' } } } },
      '/api/marketing/referrals': { get: { tags: ['Marketing'], summary: 'Get referrals', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Referral list' } } } },
      '/api/marketing/referrals/{code}': { get: { tags: ['Marketing'], summary: 'Get referral by code', parameters: [{ name: 'code', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Referral details' } } } },
      '/api/marketing/affiliates': { get: { tags: ['Marketing'], summary: 'Get affiliate data', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Affiliate data' } } } },
      '/api/marketing/email-campaigns': { get: { tags: ['Marketing'], summary: 'List email campaigns', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Campaign list' } } } },
      '/api/marketing/push/subscribe': { post: { tags: ['Marketing'], summary: 'Subscribe to push notifications', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Subscribed' } } } },
      '/api/marketing/push/send': { post: { tags: ['Marketing'], summary: 'Send push notification', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Notification sent' } } } },

      // ======== AI ========
      '/api/ai/product-description': { post: { tags: ['AI'], summary: 'Generate product description with AI', security: [{ cookieAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name'], properties: { name: { type: 'string' }, category: { type: 'string' }, features: { type: 'array', items: { type: 'string' } } } } } } }, responses: { '200': { description: 'Generated description' } } } },
      '/api/ai/seo-meta': { post: { tags: ['AI'], summary: 'Generate SEO metadata with AI', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Generated SEO meta' } } } },
      '/api/ai/tags': { post: { tags: ['AI'], summary: 'Auto-tag a product', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Generated tags' } } } },
      '/api/ai/review-analysis': { post: { tags: ['AI'], summary: 'Analyze review sentiment', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Sentiment analysis' } } } },
      '/api/ai/sales-forecast': { get: { tags: ['AI'], summary: 'Get sales forecast', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Sales forecast' } } } },

      // ======== INVENTORY ========
      '/api/inventory/warehouses': { get: { tags: ['Inventory'], summary: 'List warehouses', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Warehouse list' } } } },
      '/api/inventory/logs': { get: { tags: ['Inventory'], summary: 'List inventory logs', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Inventory logs' } } } },
      '/api/inventory/adjustments': { post: { tags: ['Inventory'], summary: 'Create stock adjustment', security: [{ cookieAuth: [] }], responses: { '201': { description: 'Adjustment created' } } } },
      '/api/inventory/alerts': { get: { tags: ['Inventory'], summary: 'Get stock alerts', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Stock alerts' } } } },
      '/api/inventory/purchase-orders': { get: { tags: ['Inventory'], summary: 'List purchase orders', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Purchase order list' } } } },

      // ======== ADMIN ========
      '/api/admin/dashboard': { get: { tags: ['Admin'], summary: 'Get admin dashboard stats', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Dashboard statistics' } } } },
      '/api/admin/products': { get: { tags: ['Admin'], summary: 'Admin product management', security: [{ cookieAuth: [] }], responses: { '200': { description: 'All products (admin)' } } } },
      '/api/admin/orders': { get: { tags: ['Admin'], summary: 'Admin order management', security: [{ cookieAuth: [] }], responses: { '200': { description: 'All orders (admin)' } } } },
      '/api/admin/audit-logs': { get: { tags: ['Admin'], summary: 'Get audit logs', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Audit logs' } } } },
      '/api/admin/security-events': { get: { tags: ['Admin'], summary: 'Get security events', security: [{ cookieAuth: [] }], responses: { '200': { description: 'Security events' } } } },

      // ======== SETTINGS ========
      '/api/settings': {
        get: {
          tags: ['Settings'],
          summary: 'Get store settings',
          parameters: [{ name: 'group', in: 'query', schema: { type: 'string', enum: ['general', 'payment', 'shipping', 'email', 'seo', 'cms', 'marketing'] } }],
          responses: { '200': { description: 'Settings data' } },
        },
      },

      // ======== SEO ========
      '/api/sitemap': {
        get: {
          tags: ['SEO'],
          summary: 'Get XML sitemap',
          parameters: [{ name: 'format', in: 'query', schema: { type: 'string', enum: ['index'] }, description: 'Return sitemap index format' }],
          responses: { '200': { description: 'XML sitemap', content: { 'application/xml': {} } } },
        },
      },
    },
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'next-auth.session-token',
          description: 'NextAuth.js session cookie. Authenticate via /api/auth/signin.',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string', format: 'email' },
            name: { type: 'string', nullable: true },
            role: { type: 'string', enum: ['super_admin', 'admin', 'vendor', 'customer'] },
            avatar: { type: 'string', nullable: true },
            phone: { type: 'string', nullable: true },
            loyaltyPoints: { type: 'integer' },
            status: { type: 'string', enum: ['active', 'suspended', 'banned'] },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            slug: { type: 'string' },
            description: { type: 'string' },
            shortDesc: { type: 'string', nullable: true },
            price: { type: 'number' },
            comparePrice: { type: 'number', nullable: true },
            images: { type: 'array', items: { type: 'string' } },
            mainImage: { type: 'string', nullable: true },
            stock: { type: 'integer' },
            isActive: { type: 'boolean' },
            isFeatured: { type: 'boolean' },
            isNewArrival: { type: 'boolean' },
            isBestSeller: { type: 'boolean' },
            avgRating: { type: 'number' },
            reviewCount: { type: 'integer' },
            category: { type: 'object', nullable: true, properties: { id: { type: 'string' }, name: { type: 'string' }, slug: { type: 'string' } } },
            brand: { type: 'object', nullable: true, properties: { id: { type: 'string' }, name: { type: 'string' }, slug: { type: 'string' } } },
            flashDeal: { type: 'object', nullable: true, properties: { id: { type: 'string' }, discountPercent: { type: 'number' }, endDate: { type: 'string', format: 'date-time' } } },
            discountPrice: { type: 'number', nullable: true },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            slug: { type: 'string' },
            description: { type: 'string', nullable: true },
            image: { type: 'string', nullable: true },
            isActive: { type: 'boolean' },
            _count: { type: 'object', properties: { products: { type: 'integer' } } },
          },
        },
        Brand: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            slug: { type: 'string' },
            logo: { type: 'string', nullable: true },
            description: { type: 'string', nullable: true },
            isActive: { type: 'boolean' },
            _count: { type: 'object', properties: { products: { type: 'integer' } } },
          },
        },
        CartItem: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            productId: { type: 'string' },
            variationId: { type: 'string', nullable: true },
            quantity: { type: 'integer' },
            product: { $ref: '#/components/schemas/Product' },
          },
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            orderNumber: { type: 'string' },
            status: { type: 'string', enum: ['pending', 'processing', 'confirmed', 'shipped', 'delivered', 'completed', 'refunded', 'cancelled'] },
            subtotal: { type: 'number' },
            discountAmount: { type: 'number' },
            shippingCost: { type: 'number' },
            taxAmount: { type: 'number' },
            totalAmount: { type: 'number' },
            currency: { type: 'string' },
            paymentMethod: { type: 'string', nullable: true },
            paymentStatus: { type: 'string', enum: ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'] },
            trackingNumber: { type: 'string', nullable: true },
            items: { type: 'array', items: { $ref: '#/components/schemas/OrderItem' } },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        OrderItem: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            productName: { type: 'string' },
            productSku: { type: 'string' },
            productImage: { type: 'string', nullable: true },
            quantity: { type: 'integer' },
            unitPrice: { type: 'number' },
            totalPrice: { type: 'number' },
          },
        },
        FlashDeal: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            discountPercent: { type: 'number' },
            startDate: { type: 'string', format: 'date-time' },
            endDate: { type: 'string', format: 'date-time' },
            isActive: { type: 'boolean' },
            product: { $ref: '#/components/schemas/Product' },
          },
        },
        Coupon: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            code: { type: 'string' },
            type: { type: 'string', enum: ['percentage', 'fixed', 'free_shipping'] },
            value: { type: 'number' },
            minOrderAmount: { type: 'number' },
            isValid: { type: 'boolean' },
            discountAmount: { type: 'number' },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page: { type: 'integer' },
            limit: { type: 'integer' },
            total: { type: 'integer' },
            totalPages: { type: 'integer' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string', nullable: true },
          },
        },
      },
    },
  };
}

export async function GET() {
  const spec = generateOpenApiSpec();
  return NextResponse.json(spec, {
    headers: {
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
