// ============ SDK GENERATOR - DEVELOPER PLATFORM ============
// Auto-generate TypeScript SDK types from Prisma schema,
// REST API client code, webhook payload types, and SDK documentation

import { cache } from '@/lib/cache';
import { observability } from '@/lib/observability';

// ============ TYPES ============

/** Prisma field type mapping to TypeScript */
interface PrismaField {
  name: string;
  type: string;
  isRequired: boolean;
  isList: boolean;
  isUnique: boolean;
  isId: boolean;
  default?: string;
  documentation?: string;
}

/** Prisma model representation */
interface PrismaModel {
  name: string;
  fields: PrismaField[];
  documentation?: string;
}

/** Generated TypeScript type */
interface GeneratedType {
  name: string;
  content: string;
}

/** REST API endpoint definition */
interface ApiEndpoint {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  description: string;
  requestType?: string;
  responseType?: string;
  params?: Array<{ name: string; type: string; required: boolean; description: string }>;
  queryParams?: Array<{ name: string; type: string; required: boolean; description: string }>;
}

/** SDK generation options */
export interface SdkGenerationOptions {
  includeWebhookTypes?: boolean;
  includeApiClient?: boolean;
  includeDocumentation?: boolean;
  moduleName?: string;
  baseUrl?: string;
}

/** Full SDK output */
export interface SdkOutput {
  types: GeneratedType[];
  apiClient: string;
  webhookTypes: GeneratedType[];
  documentation: string;
  indexFile: string;
}

// ============ PRISMA SCHEMA MODEL REGISTRY ============

/**
 * Registry of all Prisma models used in the SDK generator.
 * These are hardcoded from the schema since we can't parse .prisma at runtime.
 */
const PRISMA_MODELS: PrismaModel[] = [
  {
    name: 'User',
    fields: [
      { name: 'id', type: 'String', isRequired: true, isList: false, isUnique: true, isId: true },
      { name: 'email', type: 'String', isRequired: true, isList: false, isUnique: true, isId: false },
      { name: 'name', type: 'String', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'role', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false, default: 'customer' },
      { name: 'status', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false, default: 'active' },
      { name: 'createdAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'updatedAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
    ],
  },
  {
    name: 'Product',
    fields: [
      { name: 'id', type: 'String', isRequired: true, isList: false, isUnique: true, isId: true },
      { name: 'name', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'slug', type: 'String', isRequired: true, isList: false, isUnique: true, isId: false },
      { name: 'description', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'price', type: 'Float', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'comparePrice', type: 'Float', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'sku', type: 'String', isRequired: true, isList: false, isUnique: true, isId: false },
      { name: 'stock', type: 'Int', isRequired: true, isList: false, isUnique: false, isId: false, default: '0' },
      { name: 'isActive', type: 'Boolean', isRequired: true, isList: false, isUnique: false, isId: false, default: 'true' },
      { name: 'categoryId', type: 'String', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'brandId', type: 'String', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'vendorId', type: 'String', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'createdAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'updatedAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
    ],
  },
  {
    name: 'Order',
    fields: [
      { name: 'id', type: 'String', isRequired: true, isList: false, isUnique: true, isId: true },
      { name: 'orderNumber', type: 'String', isRequired: true, isList: false, isUnique: true, isId: false },
      { name: 'userId', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'status', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false, default: 'pending' },
      { name: 'total', type: 'Float', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'subtotal', type: 'Float', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'shippingCost', type: 'Float', isRequired: true, isList: false, isUnique: false, isId: false, default: '0' },
      { name: 'discount', type: 'Float', isRequired: true, isList: false, isUnique: false, isId: false, default: '0' },
      { name: 'paymentMethod', type: 'String', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'paymentStatus', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false, default: 'pending' },
      { name: 'createdAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'updatedAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
    ],
  },
  {
    name: 'Category',
    fields: [
      { name: 'id', type: 'String', isRequired: true, isList: false, isUnique: true, isId: true },
      { name: 'name', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'slug', type: 'String', isRequired: true, isList: false, isUnique: true, isId: false },
      { name: 'description', type: 'String', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'parentId', type: 'String', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'isActive', type: 'Boolean', isRequired: true, isList: false, isUnique: false, isId: false, default: 'true' },
      { name: 'createdAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'updatedAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
    ],
  },
  {
    name: 'Brand',
    fields: [
      { name: 'id', type: 'String', isRequired: true, isList: false, isUnique: true, isId: true },
      { name: 'name', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'slug', type: 'String', isRequired: true, isList: false, isUnique: true, isId: false },
      { name: 'logo', type: 'String', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'isActive', type: 'Boolean', isRequired: true, isList: false, isUnique: false, isId: false, default: 'true' },
      { name: 'createdAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'updatedAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
    ],
  },
  {
    name: 'Tenant',
    fields: [
      { name: 'id', type: 'String', isRequired: true, isList: false, isUnique: true, isId: true },
      { name: 'name', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'slug', type: 'String', isRequired: true, isList: false, isUnique: true, isId: false },
      { name: 'subdomain', type: 'String', isRequired: true, isList: false, isUnique: true, isId: false },
      { name: 'plan', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false, default: 'free' },
      { name: 'status', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false, default: 'active' },
      { name: 'locale', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false, default: 'en' },
      { name: 'currency', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false, default: 'BDT' },
      { name: 'createdAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'updatedAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
    ],
  },
  {
    name: 'ApiKey',
    fields: [
      { name: 'id', type: 'String', isRequired: true, isList: false, isUnique: true, isId: true },
      { name: 'tenantId', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'name', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'key', type: 'String', isRequired: true, isList: false, isUnique: true, isId: false },
      { name: 'type', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false, default: 'private' },
      { name: 'permissions', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false, default: '[]' },
      { name: 'isActive', type: 'Boolean', isRequired: true, isList: false, isUnique: false, isId: false, default: 'true' },
      { name: 'expiresAt', type: 'DateTime', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'lastUsedAt', type: 'DateTime', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'createdAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'updatedAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
    ],
  },
  {
    name: 'Webhook',
    fields: [
      { name: 'id', type: 'String', isRequired: true, isList: false, isUnique: true, isId: true },
      { name: 'tenantId', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'url', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'events', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'secret', type: 'String', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'isActive', type: 'Boolean', isRequired: true, isList: false, isUnique: false, isId: false, default: 'true' },
      { name: 'failureCount', type: 'Int', isRequired: true, isList: false, isUnique: false, isId: false, default: '0' },
      { name: 'lastFiredAt', type: 'DateTime', isRequired: false, isList: false, isUnique: false, isId: false },
      { name: 'createdAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
      { name: 'updatedAt', type: 'DateTime', isRequired: true, isList: false, isUnique: false, isId: false },
    ],
  },
];

// ============ REST API ENDPOINTS REGISTRY ============

const API_ENDPOINTS: ApiEndpoint[] = [
  // Products
  { method: 'GET', path: '/api/products', description: 'List all products', responseType: 'Product[]', queryParams: [{ name: 'page', type: 'number', required: false, description: 'Page number' }, { name: 'limit', type: 'number', required: false, description: 'Items per page' }, { name: 'category', type: 'string', required: false, description: 'Filter by category slug' }, { name: 'search', type: 'string', required: false, description: 'Search query' }] },
  { method: 'GET', path: '/api/products/{slug}', description: 'Get a product by slug', responseType: 'Product', params: [{ name: 'slug', type: 'string', required: true, description: 'Product slug' }] },
  { method: 'POST', path: '/api/products', description: 'Create a new product', requestType: 'CreateProductInput', responseType: 'Product' },
  // Categories
  { method: 'GET', path: '/api/categories', description: 'List all categories', responseType: 'Category[]' },
  // Brands
  { method: 'GET', path: '/api/brands', description: 'List all brands', responseType: 'Brand[]' },
  // Orders
  { method: 'GET', path: '/api/orders', description: 'List all orders', responseType: 'Order[]', queryParams: [{ name: 'status', type: 'string', required: false, description: 'Filter by order status' }] },
  { method: 'GET', path: '/api/orders/{id}', description: 'Get an order by ID', responseType: 'Order', params: [{ name: 'id', type: 'string', required: true, description: 'Order ID' }] },
  { method: 'POST', path: '/api/orders', description: 'Create a new order', requestType: 'CreateOrderInput', responseType: 'Order' },
  // Cart
  { method: 'GET', path: '/api/cart', description: 'Get current cart', responseType: 'CartItem[]' },
  { method: 'POST', path: '/api/cart', description: 'Add item to cart', requestType: 'AddToCartInput', responseType: 'CartItem' },
  // Search
  { method: 'GET', path: '/api/search', description: 'Search products', responseType: 'Product[]', queryParams: [{ name: 'q', type: 'string', required: true, description: 'Search query' }] },
  // Developer - API Keys
  { method: 'GET', path: '/api/developer/api-keys', description: 'List API keys', responseType: 'ApiKeyRecord[]' },
  { method: 'POST', path: '/api/developer/api-keys', description: 'Create a new API key', requestType: 'CreateApiKeyInput', responseType: 'ApiKeyRecord' },
  { method: 'GET', path: '/api/developer/api-keys/{id}', description: 'Get API key by ID', responseType: 'ApiKeyRecord', params: [{ name: 'id', type: 'string', required: true, description: 'API key ID' }] },
  { method: 'PUT', path: '/api/developer/api-keys/{id}', description: 'Update an API key', requestType: 'UpdateApiKeyInput', responseType: 'ApiKeyRecord', params: [{ name: 'id', type: 'string', required: true, description: 'API key ID' }] },
  { method: 'DELETE', path: '/api/developer/api-keys/{id}', description: 'Delete an API key', params: [{ name: 'id', type: 'string', required: true, description: 'API key ID' }] },
  { method: 'POST', path: '/api/developer/api-keys/{id}/rotate', description: 'Rotate an API key', responseType: 'ApiKeyRecord', params: [{ name: 'id', type: 'string', required: true, description: 'API key ID' }] },
  // Developer - Webhooks
  { method: 'POST', path: '/api/developer/webhooks/test', description: 'Test a webhook delivery', requestType: 'WebhookTestInput', responseType: 'WebhookTestResult' },
  // Developer - SDK
  { method: 'GET', path: '/api/developer/sdk', description: 'Download the generated SDK', queryParams: [{ name: 'format', type: 'string', required: false, description: 'SDK format (typescript)' }] },
  // Developer - Docs
  { method: 'GET', path: '/api/developer/docs', description: 'Get OpenAPI specification', responseType: 'OpenAPISpec' },
];

// ============ SDK GENERATION ============

/**
 * Generate the full SDK output including types, API client, webhook types, and documentation.
 */
export function generateSdk(options: SdkGenerationOptions = {}): SdkOutput {
  const logger = observability.createLogger('developer-sdk-generator');
  const moduleName = options.moduleName ?? 'CommerceOS';
  const baseUrl = options.baseUrl ?? 'https://api.shopbd.com';

  logger.info('Generating SDK', { moduleName, baseUrl });

  const types = generateTypeScriptTypes();
  const apiClient = options.includeApiClient !== false ? generateApiClient(baseUrl, moduleName) : '';
  const webhookTypes = options.includeWebhookTypes !== false ? generateWebhookPayloadTypes() : [];
  const documentation = options.includeDocumentation !== false ? generateDocumentation(types, apiClient, webhookTypes, moduleName) : '';
  const indexFile = generateIndexFile(types, apiClient, webhookTypes);

  return {
    types,
    apiClient,
    webhookTypes,
    documentation,
    indexFile,
  };
}

// ============ TYPESCRIPT TYPE GENERATION ============

/**
 * Generate TypeScript interfaces from the Prisma model registry.
 */
function generateTypeScriptTypes(): GeneratedType[] {
  const types: GeneratedType[] = [];

  for (const model of PRISMA_MODELS) {
    types.push(generateModelType(model));
    types.push(generateCreateInputType(model));
    types.push(generateUpdateInputType(model));
  }

  // Add utility types
  types.push({
    name: 'PaginatedResponse',
    content: `export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}`,
  });

  types.push({
    name: 'ApiResponse',
    content: `export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}`,
  });

  return types;
}

/**
 * Generate a TypeScript interface for a Prisma model.
 */
function generateModelType(model: PrismaModel): GeneratedType {
  const lines: string[] = [];
  lines.push(`/** ${model.name} model */`);
  lines.push(`export interface ${model.name} {`);

  for (const field of model.fields) {
    const tsType = prismaTypeToTs(field.type, field.isList);
    const optional = field.isRequired ? '' : '?';
    const comment = field.isId ? ' // Primary key' : field.isUnique ? ' // Unique' : '';
    lines.push(`  ${field.name}${optional}: ${tsType};${comment}`);
  }

  lines.push('}');
  return { name: model.name, content: lines.join('\n') };
}

/**
 * Generate a CreateInput type for a model (excludes id, timestamps).
 */
function generateCreateInputType(model: PrismaModel): GeneratedType {
  const lines: string[] = [];
  lines.push(`/** Input type for creating a ${model.name} */`);
  lines.push(`export interface Create${model.name}Input {`);

  for (const field of model.fields) {
    // Skip auto-generated fields
    if (field.isId || field.name === 'createdAt' || field.name === 'updatedAt') continue;
    // Skip fields with defaults (they are optional)
    if (field.default) continue;

    const tsType = prismaTypeToTs(field.type, field.isList);
    const optional = field.isRequired ? '' : '?';
    lines.push(`  ${field.name}${optional}: ${tsType};`);
  }

  lines.push('}');
  return { name: `Create${model.name}Input`, content: lines.join('\n') };
}

/**
 * Generate an UpdateInput type for a model (all fields optional except id).
 */
function generateUpdateInputType(model: PrismaModel): GeneratedType {
  const lines: string[] = [];
  lines.push(`/** Input type for updating a ${model.name} */`);
  lines.push(`export interface Update${model.name}Input {`);

  for (const field of model.fields) {
    if (field.isId || field.name === 'createdAt' || field.name === 'updatedAt') continue;

    const tsType = prismaTypeToTs(field.type, field.isList);
    lines.push(`  ${field.name}?: ${tsType};`);
  }

  lines.push('}');
  return { name: `Update${model.name}Input`, content: lines.join('\n') };
}

// ============ WEBHOOK PAYLOAD TYPE GENERATION ============

/**
 * Generate TypeScript types for webhook payload events.
 */
function generateWebhookPayloadTypes(): GeneratedType[] {
  const types: GeneratedType[] = [];

  // Base webhook event envelope
  types.push({
    name: 'WebhookEvent',
    content: `/** Base webhook event envelope */
export interface WebhookEvent<T = unknown> {
  id: string;
  event: string;
  timestamp: string;
  data: T;
}`,
  });

  // Individual event payload types
  const eventPayloads: Array<{ name: string; fields: Array<{ name: string; type: string; optional: boolean }> }> = [
    {
      name: 'OrderCreatedPayload',
      fields: [
        { name: 'orderId', type: 'string', optional: false },
        { name: 'tenantId', type: 'string', optional: false },
        { name: 'customerId', type: 'string', optional: false },
        { name: 'total', type: 'number', optional: false },
        { name: 'currency', type: 'string', optional: false },
      ],
    },
    {
      name: 'OrderPaidPayload',
      fields: [
        { name: 'orderId', type: 'string', optional: false },
        { name: 'tenantId', type: 'string', optional: false },
        { name: 'amount', type: 'number', optional: false },
        { name: 'paymentMethod', type: 'string', optional: false },
        { name: 'transactionId', type: 'string', optional: false },
      ],
    },
    {
      name: 'OrderShippedPayload',
      fields: [
        { name: 'orderId', type: 'string', optional: false },
        { name: 'tenantId', type: 'string', optional: false },
        { name: 'trackingNumber', type: 'string', optional: false },
        { name: 'carrier', type: 'string', optional: false },
      ],
    },
    {
      name: 'ProductCreatedPayload',
      fields: [
        { name: 'productId', type: 'string', optional: false },
        { name: 'tenantId', type: 'string', optional: false },
        { name: 'vendorId', type: 'string', optional: false },
        { name: 'name', type: 'string', optional: false },
        { name: 'price', type: 'number', optional: false },
      ],
    },
    {
      name: 'ProductUpdatedPayload',
      fields: [
        { name: 'productId', type: 'string', optional: false },
        { name: 'tenantId', type: 'string', optional: false },
        { name: 'changes', type: 'string[]', optional: false },
      ],
    },
    {
      name: 'InventoryLowStockPayload',
      fields: [
        { name: 'productId', type: 'string', optional: false },
        { name: 'tenantId', type: 'string', optional: false },
        { name: 'warehouseId', type: 'string', optional: false },
        { name: 'currentStock', type: 'number', optional: false },
        { name: 'threshold', type: 'number', optional: false },
      ],
    },
    {
      name: 'PaymentReceivedPayload',
      fields: [
        { name: 'paymentId', type: 'string', optional: false },
        { name: 'tenantId', type: 'string', optional: false },
        { name: 'orderId', type: 'string', optional: false },
        { name: 'amount', type: 'number', optional: false },
        { name: 'gateway', type: 'string', optional: false },
      ],
    },
    {
      name: 'UserRegisteredPayload',
      fields: [
        { name: 'userId', type: 'string', optional: false },
        { name: 'email', type: 'string', optional: false },
        { name: 'role', type: 'string', optional: false },
      ],
    },
  ];

  for (const payload of eventPayloads) {
    const lines: string[] = [];
    lines.push(`/** Payload for ${payload.name.replace('Payload', '')} events */`);
    lines.push(`export interface ${payload.name} {`);
    for (const field of payload.fields) {
      lines.push(`  ${field.name}${field.optional ? '?' : ''}: ${field.type};`);
    }
    lines.push('}');
    types.push({ name: payload.name, content: lines.join('\n') });
  }

  // Event type union
  types.push({
    name: 'WebhookEventType',
    content: `/** All supported webhook event types */
export type WebhookEventType =
  | 'order.created'
  | 'order.paid'
  | 'order.shipped'
  | 'order.delivered'
  | 'order.cancelled'
  | 'order.refunded'
  | 'product.created'
  | 'product.updated'
  | 'product.deleted'
  | 'product.published'
  | 'inventory.low_stock'
  | 'inventory.updated'
  | 'user.registered'
  | 'user.login'
  | 'payment.received'
  | 'payment.failed'
  | 'payment.refunded'
  | 'subscription.created'
  | 'subscription.renewed'
  | 'subscription.cancelled'
  | 'vendor.registered'
  | 'vendor.approved'
  | 'vendor.payout';`,
  });

  // Signature verification helper type
  types.push({
    name: 'WebhookVerificationResult',
    content: `/** Result of webhook signature verification */
export interface WebhookVerificationResult {
  verified: boolean;
  event?: WebhookEvent;
  error?: string;
}`,
  });

  return types;
}

// ============ REST API CLIENT GENERATION ============

/**
 * Generate a TypeScript REST API client class.
 */
function generateApiClient(baseUrl: string, moduleName: string): string {
  return `/**
 * ${moduleName} REST API Client
 * Auto-generated SDK client for the ${moduleName} API
 */

export class ${moduleName}Client {
  private baseUrl: string;
  private apiKey: string;
  private tenantId: string;

  constructor(options: { baseUrl?: string; apiKey: string; tenantId: string }) {
    this.baseUrl = options.baseUrl ?? '${baseUrl}';
    this.apiKey = options.apiKey;
    this.tenantId = options.tenantId;
  }

  private async request<T>(
    method: string,
    path: string,
    options?: {
      body?: unknown;
      params?: Record<string, string>;
      queryParams?: Record<string, string>;
    }
  ): Promise<ApiResponse<T>> {
    let url = this.baseUrl + path;

    // Replace path parameters
    if (options?.params) {
      for (const [key, value] of Object.entries(options.params)) {
        url = url.replace(\`{\${key}}\`, encodeURIComponent(value));
      }
    }

    // Add query parameters
    if (options?.queryParams) {
      const searchParams = new URLSearchParams(options.queryParams);
      url += \`?\${searchParams.toString()}\`;
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': \`Bearer \${this.apiKey}\`,
      'X-Tenant-ID': this.tenantId,
    };

    const response = await fetch(url, {
      method,
      headers,
      body: options?.body ? JSON.stringify(options.body) : undefined,
    });

    return response.json();
  }

${API_ENDPOINTS.map((ep) => generateApiMethod(ep)).join('\n\n')}
}
`;
}

/**
 * Generate a single API method for the client.
 */
function generateApiMethod(endpoint: ApiEndpoint): string {
  const methodName = getMethodName(endpoint);
  const paramDoc = endpoint.params?.map((p) => `   * @param ${p.name} - ${p.description}`).join('\n') ?? '';
  const queryDoc = endpoint.queryParams?.map((p) => `   * @param ${p.name} - ${p.description}`).join('\n') ?? '';

  const params: string[] = [];
  if (endpoint.params) {
    params.push(`params: { ${endpoint.params.map((p) => `${p.name}${p.required ? '' : '?'}: ${p.type}`).join('; ')} }`);
  }
  if (endpoint.queryParams) {
    params.push(`queryParams?: { ${endpoint.queryParams.map((p) => `${p.name}?: ${p.type}`).join('; ')} }`);
  }
  if (endpoint.requestType) {
    params.push(`body: ${endpoint.requestType}`);
  }

  const responseType = endpoint.responseType ?? 'void';
  const callArgs: string[] = [
    `'${endpoint.method}'`,
    `'${endpoint.path}'`,
  ];
  const optionsObj: string[] = [];
  if (endpoint.params) optionsObj.push('params');
  if (endpoint.queryParams) optionsObj.push('queryParams');
  if (endpoint.requestType) optionsObj.push('body');
  if (optionsObj.length > 0) {
    callArgs.push(`{ ${optionsObj.join(', ')} }`);
  }

  const doc = `  /**
   * ${endpoint.description}${paramDoc ? '\n' + paramDoc : ''}${queryDoc ? '\n' + queryDoc : ''}
   */`;

  return `${doc}
  async ${methodName}(${params.join(', ')}): Promise<ApiResponse<${responseType}>> {
    return this.request<${responseType}>(${callArgs.join(', ')});
  }`;
}

/**
 * Derive a method name from an API endpoint.
 */
function getMethodName(endpoint: ApiEndpoint): string {
  const pathPart = endpoint.path
    .replace('/api/', '')
    .replace(/\/\{[^}]+\}/g, '')
    .replace(/\//g, '_');

  const methodPrefix: Record<string, string> = {
    GET: 'get',
    POST: 'create',
    PUT: 'update',
    PATCH: 'patch',
    DELETE: 'delete',
  };

  const prefix = methodPrefix[endpoint.method] ?? 'call';

  // Special cases for better naming
  if (endpoint.path.includes('/test') && endpoint.method === 'POST') return 'testWebhook';
  if (endpoint.path.includes('/rotate') && endpoint.method === 'POST') return 'rotateApiKey';
  if (endpoint.path.includes('/search') && endpoint.method === 'GET') return 'search';

  const parts = pathPart.split('_');
  const name = parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');

  return `${prefix}${name}`;
}

// ============ DOCUMENTATION GENERATION ============

/**
 * Generate SDK documentation in Markdown format.
 */
function generateDocumentation(
  types: GeneratedType[],
  apiClient: string,
  webhookTypes: GeneratedType[],
  moduleName: string
): string {
  const lines: string[] = [];

  lines.push(`# ${moduleName} SDK Documentation`);
  lines.push('');
  lines.push('## Installation');
  lines.push('');
  lines.push('```bash');
  lines.push('npm install @shopbd/commerceos-sdk');
  lines.push('```');
  lines.push('');

  lines.push('## Quick Start');
  lines.push('');
  lines.push('```typescript');
  lines.push(`import { ${moduleName}Client } from '@shopbd/commerceos-sdk';`);
  lines.push('');
  lines.push('const client = new ${moduleName}Client({');
  lines.push("  apiKey: 'sk_live_ro_your_api_key',");
  lines.push("  tenantId: 'your_tenant_id',");
  lines.push('});');
  lines.push('');
  lines.push('// List products');
  lines.push('const products = await client.getProducts();');
  lines.push('');
  lines.push('// Get a specific product');
  lines.push("const product = await client.getProductBySlug({ slug: 'my-product' });");
  lines.push('```');
  lines.push('');

  lines.push('## Authentication');
  lines.push('');
  lines.push('All API requests require authentication via an API key.');
  lines.push('Include your API key in the `Authorization` header:');
  lines.push('');
  lines.push('```');
  lines.push('Authorization: Bearer sk_live_ro_your_api_key');
  lines.push('X-Tenant-ID: your_tenant_id');
  lines.push('```');
  lines.push('');

  lines.push('## API Reference');
  lines.push('');
  for (const endpoint of API_ENDPOINTS) {
    const methodName = getMethodName(endpoint);
    lines.push(`### \`${methodName}\``);
    lines.push('');
    lines.push(`${endpoint.method} ${endpoint.path}`);
    lines.push('');
    lines.push(`${endpoint.description}`);
    lines.push('');
    if (endpoint.requestType) {
      lines.push(`**Request Body:** \`${endpoint.requestType}\``);
      lines.push('');
    }
    if (endpoint.responseType) {
      lines.push(`**Response:** \`${endpoint.responseType}\``);
      lines.push('');
    }
  }

  lines.push('## Types');
  lines.push('');
  lines.push('### Model Types');
  lines.push('');
  for (const type of types) {
    if (!type.name.startsWith('Create') && !type.name.startsWith('Update') && type.name !== 'PaginatedResponse' && type.name !== 'ApiResponse') {
      lines.push(`#### ${type.name}`);
      lines.push('');
      lines.push('```typescript');
      lines.push(type.content);
      lines.push('```');
      lines.push('');
    }
  }

  if (webhookTypes.length > 0) {
    lines.push('## Webhook Events');
    lines.push('');
    lines.push('### Event Types');
    lines.push('');
    for (const type of webhookTypes) {
      if (type.name === 'WebhookEventType') {
        lines.push('```typescript');
        lines.push(type.content);
        lines.push('```');
        lines.push('');
      }
    }

    lines.push('### Payload Types');
    lines.push('');
    for (const type of webhookTypes) {
      if (type.name !== 'WebhookEventType' && type.name !== 'WebhookEvent' && type.name !== 'WebhookVerificationResult') {
        lines.push(`#### ${type.name}`);
        lines.push('');
        lines.push('```typescript');
        lines.push(type.content);
        lines.push('```');
        lines.push('');
      }
    }

    lines.push('### Signature Verification');
    lines.push('');
    lines.push('Verify webhook signatures using HMAC-SHA256:');
    lines.push('');
    lines.push('```typescript');
    lines.push("import { createHmac } from 'crypto';");
    lines.push('');
    lines.push('function verifySignature(payload: string, secret: string, signature: string): boolean {');
    lines.push("  const hmac = createHmac('sha256', secret);");
    lines.push('  hmac.update(payload);');
    lines.push("  const expected = `sha256=${hmac.digest('hex')}`;");
    lines.push('  return expected === signature;');
    lines.push('}');
    lines.push('```');
    lines.push('');
  }

  lines.push('## Rate Limits');
  lines.push('');
  lines.push('| Scope | Requests per minute |');
  lines.push('|-------|-------------------:|');
  lines.push('| Read  | 120 |');
  lines.push('| Write | 60 |');
  lines.push('| Admin | 30 |');
  lines.push('');

  return lines.join('\n');
}

// ============ INDEX FILE GENERATION ============

/**
 * Generate the index.ts barrel file that re-exports everything.
 */
function generateIndexFile(
  types: GeneratedType[],
  apiClient: string,
  webhookTypes: GeneratedType[]
): string {
  const lines: string[] = [];

  lines.push(`// Auto-generated by CommerceOS SDK Generator`);
  lines.push('');

  // Export types
  for (const type of types) {
    lines.push(`export { ${type.name} } from './types';`);
  }

  // Export webhook types
  for (const type of webhookTypes) {
    lines.push(`export { ${type.name} } from './webhook-types';`);
  }

  // Export client
  if (apiClient) {
    lines.push(`export { CommerceOSClient } from './client';`);
  }

  return lines.join('\n');
}

// ============ HELPER FUNCTIONS ============

/**
 * Convert a Prisma field type to a TypeScript type.
 */
function prismaTypeToTs(prismaType: string, isList: boolean): string {
  const typeMap: Record<string, string> = {
    String: 'string',
    Int: 'number',
    Float: 'number',
    Boolean: 'boolean',
    DateTime: 'Date | string',
    Json: 'Record<string, unknown>',
    Bytes: 'Buffer',
  };

  let tsType = typeMap[prismaType] ?? prismaType;

  if (isList) {
    tsType = `${tsType}[]`;
  }

  return tsType;
}

/**
 * Get the full SDK as a single concatenated string (for download).
 */
export function getSdkAsString(options: SdkGenerationOptions = {}): string {
  const sdk = generateSdk(options);
  const sections: string[] = [];

  sections.push('// ============ TYPES ============');
  sections.push('');
  for (const type of sdk.types) {
    sections.push(type.content);
    sections.push('');
  }

  if (sdk.webhookTypes.length > 0) {
    sections.push('// ============ WEBHOOK TYPES ============');
    sections.push('');
    for (const type of sdk.webhookTypes) {
      sections.push(type.content);
      sections.push('');
    }
  }

  if (sdk.apiClient) {
    sections.push('// ============ API CLIENT ============');
    sections.push('');
    sections.push(sdk.apiClient);
    sections.push('');
  }

  if (sdk.documentation) {
    sections.push('// ============ DOCUMENTATION ============');
    sections.push('// See the generated documentation for usage details');
    sections.push('');
  }

  return sections.join('\n');
}
