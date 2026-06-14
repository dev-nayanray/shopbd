// ============ WEBHOOK TESTING TOOL - DEVELOPER PLATFORM ============
// Production-grade webhook testing with HMAC-SHA256 signature generation,
// test dispatch to user-provided URLs, response logging, retry simulation,
// and payload templates for all event types

import { createHmac, randomBytes, timingSafeEqual as cryptoTimingSafeEqual } from 'crypto';
import { cache } from '@/lib/cache';
import { db } from '@/lib/db';
import { eventBus } from '@/lib/event-bus';
import { observability } from '@/lib/observability';

// ============ CONSTANTS ============

/** Timeout for test webhook HTTP requests (10 seconds) */
const TEST_WEBHOOK_TIMEOUT = 10 * 1000;

/** Maximum number of test results retained per URL */
const MAX_TEST_RESULTS = 50;

/** Cache TTL for test results: 30 minutes */
const TEST_RESULT_CACHE_TTL = 30 * 60 * 1000;

// ============ TYPES ============

/** Supported event types for webhook testing */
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
  | 'vendor.payout';

/** Result of a test webhook dispatch */
export interface WebhookTestResult {
  id: string;
  url: string;
  event: WebhookEventType;
  payload: Record<string, unknown>;
  signature: string;
  statusCode: number | null;
  response: string | null;
  responseTimeMs: number;
  success: boolean;
  error: string | null;
  timestamp: string;
  retrySimulation?: {
    attempt: number;
    maxAttempts: number;
    retryDelayMs: number;
    results: Array<{
      attempt: number;
      statusCode: number | null;
      success: boolean;
      responseTimeMs: number;
      error: string | null;
    }>;
  };
}

/** Options for testing a webhook */
export interface WebhookTestOptions {
  url: string;
  event: WebhookEventType;
  secret?: string;
  payload?: Record<string, unknown>;
  simulateRetries?: boolean;
  maxRetryAttempts?: number;
  retryDelayMs?: number;
  customHeaders?: Record<string, string>;
}

/** Response log entry */
export interface WebhookResponseLog {
  id: string;
  webhookId: string;
  url: string;
  event: string;
  statusCode: number | null;
  response: string | null;
  responseTimeMs: number;
  success: boolean;
  error: string | null;
  timestamp: string;
}

/** Status tracking for a webhook endpoint */
export interface WebhookEndpointStatus {
  url: string;
  totalTests: number;
  successCount: number;
  failureCount: number;
  averageResponseTimeMs: number;
  lastTestedAt: string | null;
  lastSuccessAt: string | null;
  lastFailureAt: string | null;
  recentResults: WebhookTestResult[];
}

// ============ IN-MEMORY TEST RESULT STORE ============

const testResultStore = new Map<string, WebhookTestResult[]>();
const responseLogStore = new Map<string, WebhookResponseLog[]>();

// ============ WEBHOOK SIGNATURE GENERATION ============

/**
 * Generate an HMAC-SHA256 signature for a webhook payload.
 * This is the same algorithm used in production webhook dispatch.
 */
export function generateWebhookSignature(
  payload: string,
  secret: string
): string {
  const hmac = createHmac('sha256', secret);
  hmac.update(payload);
  return `sha256=${hmac.digest('hex')}`;
}

/**
 * Verify a webhook signature using HMAC-SHA256.
 * Used by recipients to verify that a webhook came from our platform.
 */
export function verifyWebhookSignature(
  payload: string,
  secret: string,
  signature: string
): boolean {
  const expectedSignature = generateWebhookSignature(payload, secret);
  return timingSafeStringEqual(expectedSignature, signature);
}

// ============ TEST WEBHOOK DISPATCH ============

/**
 * Dispatch a test webhook to a user-provided URL.
 * Sends a real HTTP POST request with HMAC-SHA256 signature and logs the response.
 */
export async function dispatchTestWebhook(
  options: WebhookTestOptions
): Promise<WebhookTestResult> {
  const logger = observability.createLogger('developer-webhook-tester');
  const testId = `test_${randomBytes(12).toString('hex')}`;

  // Validate URL
  try {
    const parsed = new URL(options.url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('Only HTTP and HTTPS URLs are supported');
    }
  } catch (err) {
    const result: WebhookTestResult = {
      id: testId,
      url: options.url,
      event: options.event,
      payload: options.payload ?? getPayloadTemplate(options.event),
      signature: '',
      statusCode: null,
      response: null,
      responseTimeMs: 0,
      success: false,
      error: `Invalid URL: ${err instanceof Error ? err.message : 'unknown error'}`,
      timestamp: new Date().toISOString(),
    };
    storeTestResult(options.url, result);
    return result;
  }

  // Generate or use provided secret
  const secret = options.secret ?? `whsec_test_${randomBytes(16).toString('hex')}`;

  // Build payload from template or custom payload
  const payload = options.payload ?? getPayloadTemplate(options.event);
  const payloadStr = JSON.stringify(payload);
  const signature = generateWebhookSignature(payloadStr, secret);

  const startTime = Date.now();

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Webhook-Signature': signature,
      'X-Webhook-Event': options.event,
      'X-Webhook-Delivery-Id': testId,
      'X-Webhook-Timestamp': new Date().toISOString(),
      'X-Webhook-Test': 'true',
      'User-Agent': 'ShopBD-WebhookTest/1.0',
      ...options.customHeaders,
    };

    const response = await fetch(options.url, {
      method: 'POST',
      headers,
      body: payloadStr,
      signal: AbortSignal.timeout(TEST_WEBHOOK_TIMEOUT),
    });

    const responseBody = await response.text().catch(() => '');
    const responseTimeMs = Date.now() - startTime;

    const result: WebhookTestResult = {
      id: testId,
      url: options.url,
      event: options.event,
      payload,
      signature,
      statusCode: response.status,
      response: responseBody.substring(0, 2000),
      responseTimeMs,
      success: response.ok,
      error: response.ok ? null : `HTTP ${response.status}: ${responseBody.substring(0, 200)}`,
      timestamp: new Date().toISOString(),
    };

    // Simulate retries if requested and initial request failed
    if (options.simulateRetries && !response.ok) {
      result.retrySimulation = await simulateRetries(
        options.url,
        options.event,
        payloadStr,
        secret,
        testId,
        options.maxRetryAttempts ?? 3,
        options.retryDelayMs ?? 1000,
        options.customHeaders
      );
    }

    storeTestResult(options.url, result);
    logResponse(testId, options.url, options.event, result);

    logger.info('Test webhook dispatched', {
      testId,
      url: options.url,
      event: options.event,
      statusCode: response.status,
      responseTimeMs,
    });

    // Publish event for observability
    await eventBus.publish({
      type: 'webhook.dispatched',
      payload: {
        webhookId: testId,
        tenantId: 'test',
        url: options.url,
        event: options.event,
        statusCode: response.status,
      },
    });

    return result;
  } catch (error) {
    const responseTimeMs = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    const result: WebhookTestResult = {
      id: testId,
      url: options.url,
      event: options.event,
      payload,
      signature,
      statusCode: null,
      response: null,
      responseTimeMs,
      success: false,
      error: errorMessage,
      timestamp: new Date().toISOString(),
    };

    // Simulate retries if requested
    if (options.simulateRetries) {
      result.retrySimulation = await simulateRetries(
        options.url,
        options.event,
        payloadStr,
        secret,
        testId,
        options.maxRetryAttempts ?? 3,
        options.retryDelayMs ?? 1000,
        options.customHeaders
      );
    }

    storeTestResult(options.url, result);
    logResponse(testId, options.url, options.event, result);

    logger.warn('Test webhook failed', {
      testId,
      url: options.url,
      event: options.event,
      error: errorMessage,
    });

    return result;
  }
}

// ============ RETRY SIMULATION ============

/**
 * Simulate retry attempts for a failed webhook delivery.
 * This helps developers test how their endpoint handles retries.
 */
async function simulateRetries(
  url: string,
  event: string,
  payloadStr: string,
  secret: string,
  originalId: string,
  maxAttempts: number,
  baseDelayMs: number,
  customHeaders?: Record<string, string>
): Promise<WebhookTestResult['retrySimulation']> {
  const results: NonNullable<WebhookTestResult['retrySimulation']>['results'] = [];

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    // Simulate exponential backoff delay (but cap at 2 seconds for testing)
    const delayMs = Math.min(baseDelayMs * Math.pow(2, attempt - 1), 2000);
    await new Promise((resolve) => setTimeout(resolve, delayMs));

    const retrySignature = generateWebhookSignature(payloadStr, secret);
    const startTime = Date.now();

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': retrySignature,
        'X-Webhook-Event': event,
        'X-Webhook-Delivery-Id': `${originalId}_retry_${attempt}`,
        'X-Webhook-Retry-Count': String(attempt),
        'X-Webhook-Test': 'true',
        'User-Agent': 'ShopBD-WebhookTest/1.0',
        ...customHeaders,
      };

      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: payloadStr,
        signal: AbortSignal.timeout(TEST_WEBHOOK_TIMEOUT),
      });

      const responseTimeMs = Date.now() - startTime;

      results.push({
        attempt,
        statusCode: response.status,
        success: response.ok,
        responseTimeMs,
        error: response.ok ? null : `HTTP ${response.status}`,
      });

      // If successful, stop retrying
      if (response.ok) break;
    } catch (error) {
      const responseTimeMs = Date.now() - startTime;
      results.push({
        attempt,
        statusCode: null,
        success: false,
        responseTimeMs,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  return {
    attempt: results.length,
    maxAttempts,
    retryDelayMs: baseDelayMs,
    results,
  };
}

// ============ PAYLOAD TEMPLATES ============

/**
 * Get a sample payload template for a given event type.
 * These templates match the structure of real webhook payloads.
 */
export function getPayloadTemplate(event: WebhookEventType): Record<string, unknown> {
  const basePayload = {
    id: `evt_${randomBytes(8).toString('hex')}`,
    event,
    timestamp: new Date().toISOString(),
    data: {} as Record<string, unknown>,
  };

  switch (event) {
    case 'order.created':
      basePayload.data = {
        orderId: 'order_sample_001',
        tenantId: 'tenant_sample',
        customerId: 'cust_sample_001',
        total: 1250.00,
        currency: 'BDT',
        items: [
          { productId: 'prod_001', name: 'Sample Product', quantity: 2, price: 625.00 },
        ],
        shippingAddress: {
          name: 'John Doe',
          street: '123 Main St',
          city: 'Dhaka',
          state: 'Dhaka',
          zipCode: '1000',
          country: 'Bangladesh',
        },
      };
      break;

    case 'order.paid':
      basePayload.data = {
        orderId: 'order_sample_001',
        tenantId: 'tenant_sample',
        amount: 1250.00,
        paymentMethod: 'sslcommerz',
        transactionId: 'txn_sample_001',
      };
      break;

    case 'order.shipped':
      basePayload.data = {
        orderId: 'order_sample_001',
        tenantId: 'tenant_sample',
        trackingNumber: 'TRK-123456789',
        carrier: 'Pathao',
      };
      break;

    case 'order.delivered':
      basePayload.data = {
        orderId: 'order_sample_001',
        tenantId: 'tenant_sample',
        deliveredAt: new Date().toISOString(),
      };
      break;

    case 'order.cancelled':
      basePayload.data = {
        orderId: 'order_sample_001',
        tenantId: 'tenant_sample',
        reason: 'Customer requested cancellation',
      };
      break;

    case 'order.refunded':
      basePayload.data = {
        orderId: 'order_sample_001',
        tenantId: 'tenant_sample',
        amount: 1250.00,
        reason: 'Product defective',
      };
      break;

    case 'product.created':
      basePayload.data = {
        productId: 'prod_sample_001',
        tenantId: 'tenant_sample',
        vendorId: 'vendor_sample_001',
        name: 'New Product Sample',
        price: 999.99,
        sku: 'SKU-SAMPLE-001',
        stock: 100,
      };
      break;

    case 'product.updated':
      basePayload.data = {
        productId: 'prod_sample_001',
        tenantId: 'tenant_sample',
        changes: ['price', 'stock'],
        previousValues: { price: 899.99, stock: 150 },
        newValues: { price: 999.99, stock: 100 },
      };
      break;

    case 'product.deleted':
      basePayload.data = {
        productId: 'prod_sample_001',
        tenantId: 'tenant_sample',
      };
      break;

    case 'product.published':
      basePayload.data = {
        productId: 'prod_sample_001',
        tenantId: 'tenant_sample',
        publishedAt: new Date().toISOString(),
      };
      break;

    case 'inventory.low_stock':
      basePayload.data = {
        productId: 'prod_sample_001',
        tenantId: 'tenant_sample',
        warehouseId: 'wh_sample_001',
        currentStock: 5,
        threshold: 10,
      };
      break;

    case 'inventory.updated':
      basePayload.data = {
        productId: 'prod_sample_001',
        tenantId: 'tenant_sample',
        warehouseId: 'wh_sample_001',
        previousStock: 100,
        newStock: 95,
        reason: 'order_fulfilled',
      };
      break;

    case 'user.registered':
      basePayload.data = {
        userId: 'user_sample_001',
        email: 'sample@example.com',
        role: 'customer',
      };
      break;

    case 'user.login':
      basePayload.data = {
        userId: 'user_sample_001',
        ip: '192.168.1.1',
        userAgent: 'Mozilla/5.0',
      };
      break;

    case 'payment.received':
      basePayload.data = {
        paymentId: 'pay_sample_001',
        tenantId: 'tenant_sample',
        orderId: 'order_sample_001',
        amount: 1250.00,
        gateway: 'sslcommerz',
      };
      break;

    case 'payment.failed':
      basePayload.data = {
        paymentId: 'pay_sample_001',
        tenantId: 'tenant_sample',
        orderId: 'order_sample_001',
        amount: 1250.00,
        gateway: 'sslcommerz',
        error: 'Insufficient funds',
      };
      break;

    case 'payment.refunded':
      basePayload.data = {
        paymentId: 'pay_sample_001',
        tenantId: 'tenant_sample',
        orderId: 'order_sample_001',
        amount: 1250.00,
      };
      break;

    case 'subscription.created':
      basePayload.data = {
        subscriptionId: 'sub_sample_001',
        tenantId: 'tenant_sample',
        planId: 'plan_professional',
      };
      break;

    case 'subscription.renewed':
      basePayload.data = {
        subscriptionId: 'sub_sample_001',
        tenantId: 'tenant_sample',
        renewedAt: new Date().toISOString(),
        nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };
      break;

    case 'subscription.cancelled':
      basePayload.data = {
        subscriptionId: 'sub_sample_001',
        tenantId: 'tenant_sample',
        reason: 'Downgrading plan',
      };
      break;

    case 'vendor.registered':
      basePayload.data = {
        vendorId: 'vendor_sample_001',
        storeName: 'Sample Store',
      };
      break;

    case 'vendor.approved':
      basePayload.data = {
        vendorId: 'vendor_sample_001',
        approvedAt: new Date().toISOString(),
      };
      break;

    case 'vendor.payout':
      basePayload.data = {
        vendorId: 'vendor_sample_001',
        amount: 5000.00,
        method: 'bank_transfer',
      };
      break;

    default:
      basePayload.data = {
        message: 'Sample event payload',
      };
  }

  return basePayload;
}

/**
 * Get all available event types with their descriptions.
 */
export function getAvailableEventTypes(): Array<{ event: WebhookEventType; description: string; category: string }> {
  return [
    { event: 'order.created', description: 'Triggered when a new order is placed', category: 'Orders' },
    { event: 'order.paid', description: 'Triggered when an order payment is confirmed', category: 'Orders' },
    { event: 'order.shipped', description: 'Triggered when an order is shipped', category: 'Orders' },
    { event: 'order.delivered', description: 'Triggered when an order is delivered', category: 'Orders' },
    { event: 'order.cancelled', description: 'Triggered when an order is cancelled', category: 'Orders' },
    { event: 'order.refunded', description: 'Triggered when an order is refunded', category: 'Orders' },
    { event: 'product.created', description: 'Triggered when a new product is created', category: 'Products' },
    { event: 'product.updated', description: 'Triggered when a product is updated', category: 'Products' },
    { event: 'product.deleted', description: 'Triggered when a product is deleted', category: 'Products' },
    { event: 'product.published', description: 'Triggered when a product is published', category: 'Products' },
    { event: 'inventory.low_stock', description: 'Triggered when stock falls below threshold', category: 'Inventory' },
    { event: 'inventory.updated', description: 'Triggered when inventory is updated', category: 'Inventory' },
    { event: 'user.registered', description: 'Triggered when a new user registers', category: 'Users' },
    { event: 'user.login', description: 'Triggered when a user logs in', category: 'Users' },
    { event: 'payment.received', description: 'Triggered when a payment is received', category: 'Payments' },
    { event: 'payment.failed', description: 'Triggered when a payment fails', category: 'Payments' },
    { event: 'payment.refunded', description: 'Triggered when a payment is refunded', category: 'Payments' },
    { event: 'subscription.created', description: 'Triggered when a subscription is created', category: 'Subscriptions' },
    { event: 'subscription.renewed', description: 'Triggered when a subscription is renewed', category: 'Subscriptions' },
    { event: 'subscription.cancelled', description: 'Triggered when a subscription is cancelled', category: 'Subscriptions' },
    { event: 'vendor.registered', description: 'Triggered when a vendor registers', category: 'Vendors' },
    { event: 'vendor.approved', description: 'Triggered when a vendor is approved', category: 'Vendors' },
    { event: 'vendor.payout', description: 'Triggered when a vendor payout is processed', category: 'Vendors' },
  ];
}

// ============ RESPONSE LOGGING & STATUS TRACKING ============

/**
 * Get the status tracking for a webhook endpoint URL.
 */
export function getEndpointStatus(url: string): WebhookEndpointStatus {
  const results = testResultStore.get(url) ?? [];
  const successResults = results.filter((r) => r.success);
  const failureResults = results.filter((r) => !r.success);
  const totalResponseTime = results.reduce((sum, r) => sum + r.responseTimeMs, 0);

  return {
    url,
    totalTests: results.length,
    successCount: successResults.length,
    failureCount: failureResults.length,
    averageResponseTimeMs: results.length > 0 ? Math.round(totalResponseTime / results.length) : 0,
    lastTestedAt: results.length > 0 ? results[results.length - 1].timestamp : null,
    lastSuccessAt: successResults.length > 0 ? successResults[successResults.length - 1].timestamp : null,
    lastFailureAt: failureResults.length > 0 ? failureResults[failureResults.length - 1].timestamp : null,
    recentResults: results.slice(-10),
  };
}

/**
 * Get all response logs for a specific webhook.
 */
export function getResponseLogs(webhookId: string, limit: number = 50): WebhookResponseLog[] {
  const logs = responseLogStore.get(webhookId) ?? [];
  return logs.slice(-limit);
}

/**
 * Get recent test results for a URL.
 */
export function getTestResults(url: string, limit: number = 20): WebhookTestResult[] {
  const results = testResultStore.get(url) ?? [];
  return results.slice(-limit);
}

/**
 * Clear test results for a URL.
 */
export function clearTestResults(url: string): void {
  testResultStore.delete(url);
}

/**
 * Generate a test webhook secret.
 */
export function generateTestSecret(): string {
  return `whsec_test_${randomBytes(24).toString('hex')}`;
}

// ============ INTERNAL HELPERS ============

/**
 * Store a test result in memory.
 */
function storeTestResult(url: string, result: WebhookTestResult): void {
  const results = testResultStore.get(url) ?? [];
  results.push(result);
  if (results.length > MAX_TEST_RESULTS) {
    results.splice(0, results.length - MAX_TEST_RESULTS);
  }
  testResultStore.set(url, results);

  // Also cache for cross-request access
  cache.set(`webhook-test:${url}:${result.id}`, result, TEST_RESULT_CACHE_TTL);
}

/**
 * Log a webhook response for audit purposes.
 */
function logResponse(
  testId: string,
  url: string,
  event: string,
  result: WebhookTestResult
): void {
  const log: WebhookResponseLog = {
    id: testId,
    webhookId: `test_${url.replace(/[^a-zA-Z0-9]/g, '_')}`,
    url,
    event,
    statusCode: result.statusCode,
    response: result.response?.substring(0, 500) ?? null,
    responseTimeMs: result.responseTimeMs,
    success: result.success,
    error: result.error,
    timestamp: result.timestamp,
  };

  const key = log.webhookId;
  const logs = responseLogStore.get(key) ?? [];
  logs.push(log);
  if (logs.length > 200) {
    logs.splice(0, logs.length - 200);
  }
  responseLogStore.set(key, logs);

  // Record metric
  observability.metrics.histogram(
    'webhook.test_response_time',
    'Webhook test response time',
    { event, success: String(result.success) },
    result.responseTimeMs
  );
}

/**
 * Timing-safe string comparison to prevent timing attacks.
 */
function timingSafeStringEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    createHmac('sha256', a).update(b).digest();
    return false;
  }
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}
