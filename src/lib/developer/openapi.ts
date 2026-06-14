// ============ OPENAPI SPECIFICATION GENERATOR - DEVELOPER PLATFORM ============
// Generate OpenAPI 3.1 specification from the API routes,
// including all models from the Prisma schema, authentication schemes,
// rate limit info, and example requests/responses

import { cache } from '@/lib/cache';
import { observability } from '@/lib/observability';

// ============ TYPES ============

/** OpenAPI 3.1 Specification structure */
export interface OpenAPISpec {
  openapi: '3.1.0';
  info: OpenAPIInfo;
  servers: OpenAPIServer[];
  paths: Record<string, Record<string, OpenAPIOperation>>;
  components: OpenAPIComponents;
  tags: OpenAPITag[];
  externalDocs?: OpenAPIExternalDocs;
}

interface OpenAPIInfo {
  title: string;
  description: string;
  version: string;
  contact?: { name: string; email: string; url: string };
  license?: { name: string; url: string };
}

interface OpenAPIServer {
  url: string;
  description: string;
  variables?: Record<string, { default: string; description: string; enum?: string[] }>;
}

interface OpenAPIOperation {
  summary: string;
  description: string;
  operationId: string;
  tags: string[];
  parameters?: OpenAPIParameter[];
  requestBody?: OpenAPIRequestBody;
  responses: Record<string, OpenAPIResponse>;
  security?: Array<Record<string, string[]>>;
  'x-rate-limit'?: OpenAPIRateLimit;
}

interface OpenAPIParameter {
  name: string;
  in: 'query' | 'header' | 'path' | 'cookie';
  description: string;
  required: boolean;
  schema: Record<string, unknown>;
  example?: unknown;
}

interface OpenAPIRequestBody {
  description: string;
  required: boolean;
  content: Record<string, { schema: Record<string, unknown>; example?: unknown }>;
}

interface OpenAPIResponse {
  description: string;
  content?: Record<string, { schema: Record<string, unknown>; example?: unknown }>;
  headers?: Record<string, { description: string; schema: Record<string, unknown> }>;
}

interface OpenAPIComponents {
  schemas: Record<string, Record<string, unknown>>;
  securitySchemes: Record<string, Record<string, unknown>>;
  parameters?: Record<string, OpenAPIParameter>;
  responses?: Record<string, OpenAPIResponse>;
}

interface OpenAPITag {
  name: string;
  description: string;
}

interface OpenAPIExternalDocs {
  url: string;
  description: string;
}

interface OpenAPIRateLimit {
  requestsPerMinute: number;
  burstLimit: number;
}

// ============ PRISMA MODEL DEFINITIONS FOR OPENAPI ============

interface SchemaModel {
  name: string;
  properties: Record<string, Record<string, unknown>>;
  required: string[];
  description: string;
}

const SCHEMA_MODELS: SchemaModel[] = [
  {
    name: 'User',
    description: 'A user in the CommerceOS platform',
    required: ['id', 'email', 'role', 'status'],
    properties: {
      id: { type: 'string', description: 'Unique identifier', example: 'clx123abc' },
      email: { type: 'string', format: 'email', description: 'User email address', example: 'user@example.com' },
      name: { type: 'string', description: 'Display name', example: 'John Doe' },
      role: { type: 'string', enum: ['super_admin', 'admin', 'vendor', 'customer'], description: 'User role', example: 'customer' },
      status: { type: 'string', enum: ['active', 'suspended', 'banned'], description: 'Account status', example: 'active' },
      avatar: { type: 'string', description: 'Avatar URL' },
      phone: { type: 'string', description: 'Phone number' },
      loyaltyPoints: { type: 'integer', description: 'Accumulated loyalty points', example: 150 },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' },
    },
  },
  {
    name: 'Product',
    description: 'A product in the catalog',
    required: ['id', 'name', 'slug', 'description', 'price', 'sku', 'stock'],
    properties: {
      id: { type: 'string', description: 'Unique identifier', example: 'clx456def' },
      name: { type: 'string', description: 'Product name', example: 'Wireless Headphones' },
      slug: { type: 'string', description: 'URL-friendly identifier', example: 'wireless-headphones' },
      description: { type: 'string', description: 'Full product description', example: 'Premium wireless headphones with noise cancellation' },
      shortDesc: { type: 'string', description: 'Brief product description' },
      price: { type: 'number', format: 'float', description: 'Current price', example: 2999.99 },
      comparePrice: { type: 'number', format: 'float', description: 'Original price for comparison', example: 3999.99 },
      costPrice: { type: 'number', format: 'float', description: 'Cost price' },
      sku: { type: 'string', description: 'Stock keeping unit', example: 'WH-001' },
      barcode: { type: 'string', description: 'Product barcode' },
      stock: { type: 'integer', description: 'Available stock quantity', example: 150 },
      lowStockThreshold: { type: 'integer', description: 'Threshold for low stock alert', example: 10 },
      manageStock: { type: 'boolean', description: 'Whether stock is managed', example: true },
      weight: { type: 'number', format: 'float', description: 'Weight in kg', example: 0.25 },
      type: { type: 'string', enum: ['physical', 'digital'], description: 'Product type', example: 'physical' },
      tags: { type: 'array', items: { type: 'string' }, description: 'Product tags', example: ['electronics', 'audio'] },
      images: { type: 'array', items: { type: 'string' }, description: 'Image URLs' },
      isActive: { type: 'boolean', description: 'Whether the product is active', example: true },
      isFeatured: { type: 'boolean', description: 'Whether the product is featured', example: false },
      categoryId: { type: 'string', description: 'Category ID' },
      brandId: { type: 'string', description: 'Brand ID' },
      vendorId: { type: 'string', description: 'Vendor ID' },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' },
    },
  },
  {
    name: 'Order',
    description: 'A customer order',
    required: ['id', 'orderNumber', 'userId', 'status', 'total', 'subtotal'],
    properties: {
      id: { type: 'string', description: 'Unique identifier', example: 'clx789ghi' },
      orderNumber: { type: 'string', description: 'Human-readable order number', example: 'ORD-2024-001' },
      userId: { type: 'string', description: 'Customer user ID' },
      status: { type: 'string', enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'], description: 'Order status', example: 'pending' },
      total: { type: 'number', format: 'float', description: 'Order total', example: 5999.99 },
      subtotal: { type: 'number', format: 'float', description: 'Subtotal before shipping and discounts', example: 5499.99 },
      shippingCost: { type: 'number', format: 'float', description: 'Shipping cost', example: 120.00 },
      discount: { type: 'number', format: 'float', description: 'Discount amount', example: 0 },
      paymentMethod: { type: 'string', description: 'Payment method used', example: 'sslcommerz' },
      paymentStatus: { type: 'string', enum: ['pending', 'paid', 'failed', 'refunded'], description: 'Payment status', example: 'pending' },
      notes: { type: 'string', description: 'Order notes' },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' },
    },
  },
  {
    name: 'Category',
    description: 'A product category',
    required: ['id', 'name', 'slug'],
    properties: {
      id: { type: 'string', description: 'Unique identifier', example: 'clxcat001' },
      name: { type: 'string', description: 'Category name', example: 'Electronics' },
      slug: { type: 'string', description: 'URL-friendly identifier', example: 'electronics' },
      description: { type: 'string', description: 'Category description' },
      image: { type: 'string', description: 'Category image URL' },
      parentId: { type: 'string', description: 'Parent category ID' },
      sortOrder: { type: 'integer', description: 'Display order', example: 0 },
      isActive: { type: 'boolean', description: 'Whether the category is active', example: true },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' },
    },
  },
  {
    name: 'Brand',
    description: 'A product brand',
    required: ['id', 'name', 'slug'],
    properties: {
      id: { type: 'string', description: 'Unique identifier', example: 'clxbrd001' },
      name: { type: 'string', description: 'Brand name', example: 'TechCo' },
      slug: { type: 'string', description: 'URL-friendly identifier', example: 'techco' },
      logo: { type: 'string', description: 'Brand logo URL' },
      description: { type: 'string', description: 'Brand description' },
      website: { type: 'string', format: 'uri', description: 'Brand website URL' },
      isActive: { type: 'boolean', description: 'Whether the brand is active', example: true },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' },
    },
  },
  {
    name: 'ApiKeyRecord',
    description: 'An API key record with enriched metadata',
    required: ['id', 'tenantId', 'name', 'type', 'scope', 'isActive'],
    properties: {
      id: { type: 'string', description: 'Unique identifier' },
      tenantId: { type: 'string', description: 'Tenant ID' },
      name: { type: 'string', description: 'API key name', example: 'Production Read Key' },
      keyPrefix: { type: 'string', description: 'Key prefix for identification', example: 'sk_live_ro_' },
      keyMasked: { type: 'string', description: 'Masked key for display', example: 'sk_live_ro_****' },
      type: { type: 'string', description: 'Key type scope', example: 'read' },
      environment: { type: 'string', enum: ['live', 'test'], description: 'Key environment', example: 'live' },
      scope: { type: 'string', enum: ['read', 'write', 'admin'], description: 'Permission scope', example: 'read' },
      permissions: { type: 'array', items: { type: 'string' }, description: 'Granular permissions', example: ['read', 'products:read', 'orders:read'] },
      rateLimitWindowMs: { type: 'integer', description: 'Rate limit window in milliseconds', example: 60000 },
      rateLimitMaxRequests: { type: 'integer', description: 'Max requests per window', example: 120 },
      usageCount: { type: 'integer', description: 'Total usage count', example: 1542 },
      lastUsedAt: { type: 'string', format: 'date-time', nullable: true, description: 'Last usage timestamp' },
      expiresAt: { type: 'string', format: 'date-time', nullable: true, description: 'Expiration timestamp' },
      isActive: { type: 'boolean', description: 'Whether the key is active', example: true },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' },
    },
  },
  {
    name: 'WebhookTestResult',
    description: 'Result of a webhook test dispatch',
    required: ['id', 'url', 'event', 'success', 'timestamp'],
    properties: {
      id: { type: 'string', description: 'Test ID' },
      url: { type: 'string', format: 'uri', description: 'Target URL', example: 'https://example.com/webhook' },
      event: { type: 'string', description: 'Event type tested', example: 'order.created' },
      payload: { type: 'object', description: 'Payload sent', additionalProperties: true },
      signature: { type: 'string', description: 'HMAC-SHA256 signature sent' },
      statusCode: { type: 'integer', nullable: true, description: 'HTTP response status code', example: 200 },
      response: { type: 'string', nullable: true, description: 'Response body (truncated)' },
      responseTimeMs: { type: 'integer', description: 'Response time in milliseconds', example: 245 },
      success: { type: 'boolean', description: 'Whether the delivery was successful', example: true },
      error: { type: 'string', nullable: true, description: 'Error message if failed' },
      timestamp: { type: 'string', format: 'date-time', description: 'Test timestamp' },
    },
  },
  {
    name: 'CreateApiKeyInput',
    description: 'Input for creating a new API key',
    required: ['name', 'scope'],
    properties: {
      name: { type: 'string', description: 'Descriptive name for the API key', example: 'Production Read Key' },
      scope: { type: 'string', enum: ['read', 'write', 'admin'], description: 'Permission scope', example: 'read' },
      environment: { type: 'string', enum: ['live', 'test'], description: 'Key environment (default: live)', example: 'live' },
      permissions: { type: 'array', items: { type: 'string' }, description: 'Granular permissions (auto-derived from scope if not provided)', example: ['read', 'products:read'] },
      rateLimitWindowMs: { type: 'integer', description: 'Rate limit window in ms (default: 60000)', example: 60000 },
      rateLimitMaxRequests: { type: 'integer', description: 'Max requests per window (default: varies by scope)', example: 120 },
      expiresAt: { type: 'string', format: 'date-time', description: 'Custom expiration date' },
    },
  },
  {
    name: 'WebhookTestInput',
    description: 'Input for testing a webhook delivery',
    required: ['url', 'event'],
    properties: {
      url: { type: 'string', format: 'uri', description: 'Target URL to send the test webhook to', example: 'https://example.com/webhook' },
      event: { type: 'string', description: 'Event type to test', example: 'order.created' },
      secret: { type: 'string', description: 'Optional secret for HMAC signature (auto-generated if not provided)' },
      payload: { type: 'object', description: 'Custom payload (template used if not provided)', additionalProperties: true },
      simulateRetries: { type: 'boolean', description: 'Whether to simulate retries on failure', example: false },
      maxRetryAttempts: { type: 'integer', description: 'Maximum retry attempts for simulation', example: 3 },
      retryDelayMs: { type: 'integer', description: 'Base delay between retries in ms', example: 1000 },
    },
  },
  {
    name: 'PaginatedResponse',
    description: 'A paginated response wrapper',
    required: ['data', 'pagination'],
    properties: {
      data: { type: 'array', items: {}, description: 'Array of results' },
      pagination: {
        type: 'object',
        properties: {
          page: { type: 'integer', description: 'Current page number', example: 1 },
          limit: { type: 'integer', description: 'Items per page', example: 20 },
          total: { type: 'integer', description: 'Total number of items', example: 150 },
          totalPages: { type: 'integer', description: 'Total number of pages', example: 8 },
        },
      },
    },
  },
  {
    name: 'ApiResponse',
    description: 'Standard API response wrapper',
    required: ['success'],
    properties: {
      success: { type: 'boolean', description: 'Whether the request was successful', example: true },
      data: { description: 'Response data' },
      error: { type: 'string', description: 'Error message if unsuccessful' },
      message: { type: 'string', description: 'Optional informational message' },
    },
  },
  {
    name: 'Tenant',
    description: 'A tenant in the CommerceOS platform',
    required: ['id', 'name', 'slug', 'subdomain', 'plan', 'status'],
    properties: {
      id: { type: 'string', description: 'Unique identifier' },
      name: { type: 'string', description: 'Tenant display name', example: 'My Store' },
      slug: { type: 'string', description: 'URL-friendly identifier', example: 'my-store' },
      subdomain: { type: 'string', description: 'Subdomain', example: 'mystore' },
      customDomain: { type: 'string', description: 'Custom domain', example: 'www.mystore.com' },
      plan: { type: 'string', enum: ['free', 'starter', 'professional', 'business', 'enterprise'], description: 'Subscription plan', example: 'professional' },
      status: { type: 'string', enum: ['active', 'suspended', 'archived'], description: 'Tenant status', example: 'active' },
      locale: { type: 'string', description: 'Default locale', example: 'en' },
      currency: { type: 'string', description: 'Default currency', example: 'BDT' },
      timezone: { type: 'string', description: 'Default timezone', example: 'Asia/Dhaka' },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' },
    },
  },
];

// ============ OPENAPI SPEC GENERATION ============

/**
 * Generate a complete OpenAPI 3.1 specification.
 */
export function generateOpenAPISpec(options?: { baseUrl?: string }): OpenAPISpec {
  const logger = observability.createLogger('developer-openapi');
  const baseUrl = options?.baseUrl ?? 'https://api.shopbd.com';

  logger.info('Generating OpenAPI specification');

  const spec: OpenAPISpec = {
    openapi: '3.1.0',
    info: {
      title: 'ShopBD CommerceOS API',
      description: `# CommerceOS Developer API

The CommerceOS API provides programmatic access to your ShopBD commerce platform.

## Authentication

All API requests require authentication using API keys. Include your API key in the \`Authorization\` header:

\`\`\`
Authorization: Bearer sk_live_ro_your_api_key_here
X-Tenant-ID: your_tenant_id
\`\`\`

## Rate Limits

Rate limits are applied per API key based on the key's scope:

| Scope | Requests per minute |
|-------|-------------------:|
| Read  | 120 |
| Write | 60 |
| Admin | 30 |

Rate limit headers are included in every response:
- \`X-RateLimit-Limit\`: Maximum requests per window
- \`X-RateLimit-Remaining\`: Remaining requests in current window
- \`X-RateLimit-Reset\`: Timestamp when the rate limit window resets

## Webhooks

Register webhook endpoints to receive real-time notifications about events in your store.
All webhook payloads are signed with HMAC-SHA256 for verification.

## SDK

Official TypeScript SDKs are available for download at \`/api/developer/sdk\`.

## Support

For API support, contact dev-support@shopbd.com.
`,
      version: '1.0.0',
      contact: {
        name: 'CommerceOS API Support',
        email: 'dev-support@shopbd.com',
        url: 'https://docs.shopbd.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      { url: baseUrl, description: 'Production server' },
      { url: 'https://sandbox-api.shopbd.com', description: 'Sandbox server (for testing)' },
      { url: 'http://localhost:3000', description: 'Local development server' },
    ],
    paths: generatePaths(),
    components: generateComponents(),
    tags: [
      { name: 'Products', description: 'Product catalog management' },
      { name: 'Categories', description: 'Category management' },
      { name: 'Brands', description: 'Brand management' },
      { name: 'Orders', description: 'Order management' },
      { name: 'Cart', description: 'Shopping cart operations' },
      { name: 'Search', description: 'Product search' },
      { name: 'API Keys', description: 'API key management for developers' },
      { name: 'Webhooks', description: 'Webhook testing and management' },
      { name: 'SDK', description: 'SDK generation and download' },
      { name: 'Documentation', description: 'API documentation and specs' },
    ],
    externalDocs: {
      url: 'https://docs.shopbd.com',
      description: 'CommerceOS Full Documentation',
    },
  };

  return spec;
}

// ============ PATH GENERATION ============

/**
 * Generate all API path definitions.
 */
function generatePaths(): Record<string, Record<string, OpenAPIOperation>> {
  const paths: Record<string, Record<string, OpenAPIOperation>> = {};

  // Products
  paths['/api/products'] = {
    get: {
      summary: 'List products',
      description: 'Retrieve a paginated list of products with optional filtering.',
      operationId: 'listProducts',
      tags: ['Products'],
      parameters: [
        { name: 'page', in: 'query', description: 'Page number', required: false, schema: { type: 'integer', default: 1, example: 1 } },
        { name: 'limit', in: 'query', description: 'Items per page', required: false, schema: { type: 'integer', default: 20, example: 20 } },
        { name: 'category', in: 'query', description: 'Filter by category slug', required: false, schema: { type: 'string', example: 'electronics' } },
        { name: 'search', in: 'query', description: 'Search query', required: false, schema: { type: 'string' } },
        { name: 'sort', in: 'query', description: 'Sort field', required: false, schema: { type: 'string', enum: ['price_asc', 'price_desc', 'newest', 'popular'], example: 'newest' } },
      ],
      responses: {
        '200': {
          description: 'Successful response with paginated products',
          content: {
            'application/json': {
              schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { type: 'array', items: { '$ref': '#/components/schemas/Product' } }, pagination: { '$ref': '#/components/schemas/PaginatedResponse' } } },
              example: { success: true, data: [{ id: 'clx456', name: 'Wireless Headphones', slug: 'wireless-headphones', price: 2999.99, stock: 150 }] },
            },
          },
        },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 120, burstLimit: 150 },
    },
  };

  paths['/api/products/{slug}'] = {
    get: {
      summary: 'Get a product',
      description: 'Retrieve a single product by its slug.',
      operationId: 'getProduct',
      tags: ['Products'],
      parameters: [
        { name: 'slug', in: 'path', description: 'Product slug', required: true, schema: { type: 'string' }, example: 'wireless-headphones' },
      ],
      responses: {
        '200': {
          description: 'Product found',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { '$ref': '#/components/schemas/Product' } } } } },
        },
        '404': { description: 'Product not found' },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 120, burstLimit: 150 },
    },
  };

  // Categories
  paths['/api/categories'] = {
    get: {
      summary: 'List categories',
      description: 'Retrieve all product categories.',
      operationId: 'listCategories',
      tags: ['Categories'],
      responses: {
        '200': {
          description: 'List of categories',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { type: 'array', items: { '$ref': '#/components/schemas/Category' } } } } } },
        },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 120, burstLimit: 150 },
    },
  };

  // Brands
  paths['/api/brands'] = {
    get: {
      summary: 'List brands',
      description: 'Retrieve all brands.',
      operationId: 'listBrands',
      tags: ['Brands'],
      responses: {
        '200': {
          description: 'List of brands',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { type: 'array', items: { '$ref': '#/components/schemas/Brand' } } } } } },
        },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 120, burstLimit: 150 },
    },
  };

  // Orders
  paths['/api/orders'] = {
    get: {
      summary: 'List orders',
      description: 'Retrieve a paginated list of orders.',
      operationId: 'listOrders',
      tags: ['Orders'],
      parameters: [
        { name: 'status', in: 'query', description: 'Filter by order status', required: false, schema: { type: 'string', enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'] } },
        { name: 'page', in: 'query', description: 'Page number', required: false, schema: { type: 'integer', default: 1 } },
        { name: 'limit', in: 'query', description: 'Items per page', required: false, schema: { type: 'integer', default: 20 } },
      ],
      responses: {
        '200': {
          description: 'Paginated list of orders',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { type: 'array', items: { '$ref': '#/components/schemas/Order' } } } } } },
        },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 60, burstLimit: 80 },
    },
  };

  paths['/api/orders/{id}'] = {
    get: {
      summary: 'Get an order',
      description: 'Retrieve a single order by ID.',
      operationId: 'getOrder',
      tags: ['Orders'],
      parameters: [
        { name: 'id', in: 'path', description: 'Order ID', required: true, schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'Order found',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { '$ref': '#/components/schemas/Order' } } } } },
        },
        '404': { description: 'Order not found' },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 60, burstLimit: 80 },
    },
  };

  // Search
  paths['/api/search'] = {
    get: {
      summary: 'Search products',
      description: 'Search the product catalog.',
      operationId: 'searchProducts',
      tags: ['Search'],
      parameters: [
        { name: 'q', in: 'query', description: 'Search query', required: true, schema: { type: 'string' }, example: 'headphones' },
      ],
      responses: {
        '200': {
          description: 'Search results',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { type: 'array', items: { '$ref': '#/components/schemas/Product' } } } } } },
        },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 120, burstLimit: 150 },
    },
  };

  // Developer - API Keys
  paths['/api/developer/api-keys'] = {
    get: {
      summary: 'List API keys',
      description: 'Retrieve all API keys for the authenticated tenant.',
      operationId: 'listApiKeys',
      tags: ['API Keys'],
      parameters: [
        { name: 'X-Tenant-ID', in: 'header', description: 'Tenant ID', required: true, schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'List of API keys',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { type: 'array', items: { '$ref': '#/components/schemas/ApiKeyRecord' } } } } } },
        },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 30, burstLimit: 40 },
    },
    post: {
      summary: 'Create an API key',
      description: 'Generate a new API key with specified scope and permissions.',
      operationId: 'createApiKey',
      tags: ['API Keys'],
      parameters: [
        { name: 'X-Tenant-ID', in: 'header', description: 'Tenant ID', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        description: 'API key creation parameters',
        required: true,
        content: {
          'application/json': {
            schema: { '$ref': '#/components/schemas/CreateApiKeyInput' },
            example: { name: 'Production Read Key', scope: 'read', environment: 'live' },
          },
        },
      },
      responses: {
        '201': {
          description: 'API key created successfully. The raw key is returned only once.',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { '$ref': '#/components/schemas/ApiKeyRecord' }, key: { type: 'string', description: 'The raw API key (shown only once)' } } } } },
        },
        '400': { description: 'Invalid input or limit reached' },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 10, burstLimit: 15 },
    },
  };

  paths['/api/developer/api-keys/{id}'] = {
    get: {
      summary: 'Get an API key',
      description: 'Retrieve a specific API key by ID.',
      operationId: 'getApiKey',
      tags: ['API Keys'],
      parameters: [
        { name: 'id', in: 'path', description: 'API key ID', required: true, schema: { type: 'string' } },
        { name: 'X-Tenant-ID', in: 'header', description: 'Tenant ID', required: true, schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'API key found',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { '$ref': '#/components/schemas/ApiKeyRecord' } } } } },
        },
        '404': { description: 'API key not found' },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 30, burstLimit: 40 },
    },
    put: {
      summary: 'Update an API key',
      description: 'Update an API key\'s name, permissions, or other settings.',
      operationId: 'updateApiKey',
      tags: ['API Keys'],
      parameters: [
        { name: 'id', in: 'path', description: 'API key ID', required: true, schema: { type: 'string' } },
        { name: 'X-Tenant-ID', in: 'header', description: 'Tenant ID', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        description: 'API key update parameters',
        required: true,
        content: {
          'application/json': {
            schema: { type: 'object', properties: { name: { type: 'string' }, permissions: { type: 'array', items: { type: 'string' } }, isActive: { type: 'boolean' } } },
            example: { name: 'Updated Key Name', isActive: true },
          },
        },
      },
      responses: {
        '200': {
          description: 'API key updated',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { '$ref': '#/components/schemas/ApiKeyRecord' } } } } },
        },
        '404': { description: 'API key not found' },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 10, burstLimit: 15 },
    },
    delete: {
      summary: 'Delete an API key',
      description: 'Permanently delete an API key.',
      operationId: 'deleteApiKey',
      tags: ['API Keys'],
      parameters: [
        { name: 'id', in: 'path', description: 'API key ID', required: true, schema: { type: 'string' } },
        { name: 'X-Tenant-ID', in: 'header', description: 'Tenant ID', required: true, schema: { type: 'string' } },
      ],
      responses: {
        '200': { description: 'API key deleted' },
        '404': { description: 'API key not found' },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 10, burstLimit: 15 },
    },
  };

  paths['/api/developer/api-keys/{id}/rotate'] = {
    post: {
      summary: 'Rotate an API key',
      description: 'Rotate an API key by revoking the old key and generating a new one with the same configuration.',
      operationId: 'rotateApiKey',
      tags: ['API Keys'],
      parameters: [
        { name: 'id', in: 'path', description: 'API key ID to rotate', required: true, schema: { type: 'string' } },
        { name: 'X-Tenant-ID', in: 'header', description: 'Tenant ID', required: true, schema: { type: 'string' } },
      ],
      responses: {
        '200': {
          description: 'API key rotated successfully. The new raw key is returned only once.',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { '$ref': '#/components/schemas/ApiKeyRecord' }, key: { type: 'string', description: 'The new raw API key' } } } } },
        },
        '404': { description: 'API key not found' },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 5, burstLimit: 8 },
    },
  };

  // Developer - Webhook Test
  paths['/api/developer/webhooks/test'] = {
    post: {
      summary: 'Test a webhook delivery',
      description: 'Send a test webhook to a specified URL with HMAC-SHA256 signature. Useful for verifying webhook endpoint configuration.',
      operationId: 'testWebhook',
      tags: ['Webhooks'],
      parameters: [
        { name: 'X-Tenant-ID', in: 'header', description: 'Tenant ID', required: true, schema: { type: 'string' } },
      ],
      requestBody: {
        description: 'Webhook test parameters',
        required: true,
        content: {
          'application/json': {
            schema: { '$ref': '#/components/schemas/WebhookTestInput' },
            example: { url: 'https://example.com/webhook', event: 'order.created' },
          },
        },
      },
      responses: {
        '200': {
          description: 'Test webhook result',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { '$ref': '#/components/schemas/WebhookTestResult' } } } } },
        },
        '400': { description: 'Invalid input' },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 10, burstLimit: 15 },
    },
  };

  // Developer - SDK
  paths['/api/developer/sdk'] = {
    get: {
      summary: 'Download SDK',
      description: 'Generate and download the TypeScript SDK for the CommerceOS API.',
      operationId: 'downloadSdk',
      tags: ['SDK'],
      parameters: [
        { name: 'format', in: 'query', description: 'SDK format', required: false, schema: { type: 'string', enum: ['typescript'], default: 'typescript' } },
      ],
      responses: {
        '200': {
          description: 'SDK generated successfully',
          content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { type: 'object', properties: { types: { type: 'string' }, apiClient: { type: 'string' }, webhookTypes: { type: 'string' }, documentation: { type: 'string' } } } } } } },
        },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 5, burstLimit: 8 },
    },
  };

  // Developer - Docs
  paths['/api/developer/docs'] = {
    get: {
      summary: 'Get API documentation',
      description: 'Retrieve the OpenAPI 3.1 specification for the CommerceOS API.',
      operationId: 'getApiDocs',
      tags: ['Documentation'],
      responses: {
        '200': {
          description: 'OpenAPI specification',
          content: { 'application/json': { schema: { type: 'object', description: 'OpenAPI 3.1 specification' } } },
        },
      },
      security: [{ BearerAuth: [] }],
      'x-rate-limit': { requestsPerMinute: 30, burstLimit: 40 },
    },
  };

  return paths;
}

// ============ COMPONENT GENERATION ============

/**
 * Generate OpenAPI components (schemas, security schemes, etc.).
 */
function generateComponents(): OpenAPIComponents {
  const schemas: Record<string, Record<string, unknown>> = {};

  for (const model of SCHEMA_MODELS) {
    schemas[model.name] = {
      type: 'object',
      description: model.description,
      required: model.required,
      properties: model.properties,
      additionalProperties: false,
    };
  }

  return {
    schemas,
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'API key (sk_live_xxx or sk_test_xxx)',
        description: 'Authenticate using an API key. Prefix identifies the key type: sk_live_ (production), sk_test_ (sandbox).',
      },
      TenantAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'X-Tenant-ID',
        description: 'Tenant identification header. Required for all requests.',
      },
    },
    parameters: {
      TenantId: {
        name: 'X-Tenant-ID',
        in: 'header',
        description: 'Tenant ID for multi-tenant isolation',
        required: true,
        schema: { type: 'string', example: 'clx_tenant_001' },
      },
      PageParam: {
        name: 'page',
        in: 'query',
        description: 'Page number for pagination',
        required: false,
        schema: { type: 'integer', default: 1, minimum: 1 },
      },
      LimitParam: {
        name: 'limit',
        in: 'query',
        description: 'Number of items per page',
        required: false,
        schema: { type: 'integer', default: 20, minimum: 1, maximum: 100 },
      },
    },
  };
}

/**
 * Get the cached OpenAPI spec or generate a new one.
 */
export function getOpenAPISpec(options?: { baseUrl?: string }): OpenAPISpec {
  const cacheKey = 'openapi:spec';
  const cached = cache.get<OpenAPISpec>(cacheKey);
  if (cached !== undefined) return cached;

  const spec = generateOpenAPISpec(options);
  cache.set(cacheKey, spec, 30 * 60 * 1000); // Cache for 30 minutes

  return spec;
}

/**
 * Get the OpenAPI spec as a JSON string.
 */
export function getOpenAPISpecJson(options?: { baseUrl?: string }): string {
  return JSON.stringify(getOpenAPISpec(options), null, 2);
}
