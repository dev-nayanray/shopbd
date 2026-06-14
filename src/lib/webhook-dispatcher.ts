// ============ WEBHOOK SYSTEM ============
// Production-ready webhook management with registration, HMAC-signed
// delivery, retry with exponential backoff, and delivery logging

import { createHmac, randomBytes } from 'crypto';
import { db } from '@/lib/db';

// ============ CONSTANTS ============

/** Maximum number of retries before giving up */
const MAX_RETRIES = 5;

/** Base delay for exponential backoff in ms (1 minute) */
const BASE_RETRY_DELAY = 60 * 1000;

/** Maximum retry delay (1 hour) */
const MAX_RETRY_DELAY = 60 * 60 * 1000;

/** Timeout for webhook HTTP requests (10 seconds) */
const WEBHOOK_TIMEOUT = 10 * 1000;

/** Maximum failure count before auto-disabling a webhook */
const MAX_FAILURE_COUNT = 25;

// ============ TYPES ============

interface WebhookPayload {
  id: string;
  event: string;
  timestamp: string;
  data: unknown;
}

// ============ WEBHOOK REGISTRATION ============

/**
 * Register a new webhook for a tenant.
 * Generates a unique secret for HMAC signature verification.
 */
export async function registerWebhook(
  tenantId: string,
  url: string,
  events: string[]
) {
  // Validate URL
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('Only HTTP and HTTPS URLs are supported');
    }
  } catch (err) {
    throw new Error(`Invalid webhook URL: ${err instanceof Error ? err.message : 'unknown error'}`);
  }

  // Validate events
  if (!events || events.length === 0) {
    throw new Error('At least one event must be specified');
  }

  // Check webhook limit for tenant
  const existingCount = await db.webhook.count({
    where: { tenantId, isActive: true },
  });

  const tenant = await db.tenant.findUnique({
    where: { id: tenantId },
    select: { limits: true },
  });

  if (tenant) {
    const limits: Record<string, number> = JSON.parse(tenant.limits || '{}');
    const maxWebhooks = limits.maxWebhooks ?? 5;
    if (maxWebhooks !== -1 && existingCount >= maxWebhooks) {
      throw new Error(`Webhook limit reached (${maxWebhooks}). Upgrade your plan to add more webhooks.`);
    }
  }

  // Generate a unique secret for this webhook
  const secret = generateWebhookSecret();

  const webhook = await db.webhook.create({
    data: {
      tenantId,
      url,
      events: JSON.stringify(events),
      secret,
      isActive: true,
    },
  });

  return webhook;
}

/**
 * Update an existing webhook's configuration.
 */
export async function updateWebhook(
  id: string,
  data: Partial<{
    url: string;
    events: string[];
    isActive: boolean;
  }>
) {
  const webhook = await db.webhook.findUnique({ where: { id } });
  if (!webhook) throw new Error('Webhook not found');

  const updateData: Record<string, unknown> = {};

  if (data.url) {
    try {
      const parsed = new URL(data.url);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        throw new Error('Only HTTP and HTTPS URLs are supported');
      }
    } catch (err) {
      throw new Error(`Invalid webhook URL: ${err instanceof Error ? err.message : 'unknown error'}`);
    }
    updateData.url = data.url;
  }

  if (data.events) {
    if (data.events.length === 0) {
      throw new Error('At least one event must be specified');
    }
    updateData.events = JSON.stringify(data.events);
  }

  if (data.isActive !== undefined) {
    updateData.isActive = data.isActive;
  }

  // Reset failure count if reactivating
  if (data.isActive === true) {
    updateData.failureCount = 0;
  }

  const updated = await db.webhook.update({
    where: { id },
    data: updateData,
  });

  return updated;
}

/**
 * Delete a webhook.
 */
export async function deleteWebhook(id: string): Promise<void> {
  // Delete all associated deliveries first
  await db.webhookDelivery.deleteMany({
    where: { webhookId: id },
  });

  await db.webhook.delete({
    where: { id },
  });
}

// ============ WEBHOOK DISPATCH ============

/**
 * Dispatch a webhook event to all matching webhooks for a tenant.
 * Finds all active webhooks for the tenant that listen for the given event,
 * then sends a POST request with HMAC signature to each.
 */
export async function dispatchWebhook(
  tenantId: string,
  event: string,
  payload: any
): Promise<void> {
  // Find all active webhooks for this tenant that listen for this event
  const webhooks = await db.webhook.findMany({
    where: {
      tenantId,
      isActive: true,
    },
  });

  const matchingWebhooks = webhooks.filter((webhook) => {
    const events: string[] = JSON.parse(webhook.events || '[]');
    // Support wildcard matching: "order.*" matches "order.created", etc.
    return events.some((e) => {
      if (e === event) return true;
      if (e.endsWith('.*')) {
        const prefix = e.slice(0, -2);
        return event.startsWith(prefix + '.');
      }
      if (e === '*') return true;
      return false;
    });
  });

  if (matchingWebhooks.length === 0) return;

  // Build the payload
  const webhookPayload: WebhookPayload = {
    id: generateDeliveryId(),
    event,
    timestamp: new Date().toISOString(),
    data: payload,
  };

  // Send to all matching webhooks concurrently
  const results = await Promise.allSettled(
    matchingWebhooks.map((webhook) => deliverWebhook(webhook, webhookPayload))
  );

  // Log any unexpected errors (not delivery failures, which are logged in deliverWebhook)
  for (const result of results) {
    if (result.status === 'rejected') {
      console.error(`[WebhookDispatcher] Unexpected error: ${result.reason}`);
    }
  }
}

/**
 * Deliver a webhook to a specific endpoint.
 * Creates a delivery record and handles the HTTP request with signature.
 */
async function deliverWebhook(
  webhook: {
    id: string;
    url: string;
    secret: string;
    failureCount: number;
  },
  payload: WebhookPayload
): Promise<void> {
  const payloadStr = JSON.stringify(payload);
  const signature = computeHmacSignature(payloadStr, webhook.secret);

  // Create delivery record
  const delivery = await db.webhookDelivery.create({
    data: {
      webhookId: webhook.id,
      event: payload.event,
      payload: payloadStr,
      success: false,
      retryCount: 0,
    },
  });

  try {
    const response = await fetch(webhook.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature,
        'X-Webhook-Event': payload.event,
        'X-Webhook-Delivery-Id': delivery.id,
        'X-Webhook-Timestamp': payload.timestamp,
        'User-Agent': 'ShopBD-Webhook/1.0',
      },
      body: payloadStr,
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT),
    });

    const responseBody = await response.text().catch(() => '');

    if (response.ok) {
      // Success
      await db.webhookDelivery.update({
        where: { id: delivery.id },
        data: {
          statusCode: response.status,
          response: responseBody.substring(0, 1000), // Truncate large responses
          success: true,
        },
      });

      // Update webhook last fired timestamp and reset failure count
      await db.webhook.update({
        where: { id: webhook.id },
        data: {
          lastFiredAt: new Date(),
          failureCount: 0,
        },
      });
    } else {
      // Non-2xx response — treat as failure
      await db.webhookDelivery.update({
        where: { id: delivery.id },
        data: {
          statusCode: response.status,
          response: responseBody.substring(0, 1000),
          success: false,
          nextRetryAt: calculateNextRetry(0),
          retryCount: 0,
        },
      });

      // Increment failure count
      await incrementFailureCount(webhook.id);
    }
  } catch (error) {
    // Network error or timeout
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    await db.webhookDelivery.update({
      where: { id: delivery.id },
      data: {
        statusCode: 0,
        response: errorMessage.substring(0, 1000),
        success: false,
        nextRetryAt: calculateNextRetry(0),
        retryCount: 0,
      },
    });

    await incrementFailureCount(webhook.id);
  }
}

/**
 * Increment the failure count for a webhook and disable if threshold exceeded.
 */
async function incrementFailureCount(webhookId: string): Promise<void> {
  const webhook = await db.webhook.findUnique({
    where: { id: webhookId },
    select: { failureCount: true },
  });

  if (!webhook) return;

  const newCount = webhook.failureCount + 1;
  const updateData: Record<string, unknown> = { failureCount: newCount };

  // Auto-disable after too many failures
  if (newCount >= MAX_FAILURE_COUNT) {
    updateData.isActive = false;
  }

  await db.webhook.update({
    where: { id: webhookId },
    data: updateData,
  });
}

// ============ SIGNATURE VERIFICATION ============

/**
 * Verify a webhook signature using HMAC-SHA256.
 * Used by recipients to verify that a webhook came from our platform.
 */
export function verifyWebhookSignature(
  payload: string,
  secret: string,
  signature: string
): boolean {
  const expectedSignature = computeHmacSignature(payload, secret);
  // Use timing-safe comparison to prevent timing attacks
  return timingSafeEqual(expectedSignature, signature);
}

// ============ RETRY MECHANISM ============

/**
 * Retry all failed webhooks that are due for a retry.
 * Should be called periodically (e.g., via a cron job).
 */
export async function retryFailedWebhooks(): Promise<void> {
  const now = new Date();

  // Find all deliveries that are due for retry
  const pendingRetries = await db.webhookDelivery.findMany({
    where: {
      success: false,
      nextRetryAt: { lte: now },
      retryCount: { lt: MAX_RETRIES },
    },
    include: {
      webhook: true,
    },
  });

  for (const delivery of pendingRetries) {
    // Skip if webhook has been deactivated
    if (!delivery.webhook.isActive) continue;

    const payload: WebhookPayload = JSON.parse(delivery.payload);
    const newRetryCount = delivery.retryCount + 1;

    try {
      const payloadStr = JSON.stringify(payload);
      const signature = computeHmacSignature(payloadStr, delivery.webhook.secret);

      const response = await fetch(delivery.webhook.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': signature,
          'X-Webhook-Event': delivery.event,
          'X-Webhook-Delivery-Id': delivery.id,
          'X-Webhook-Retry-Count': String(newRetryCount),
          'User-Agent': 'ShopBD-Webhook/1.0',
        },
        body: payloadStr,
        signal: AbortSignal.timeout(WEBHOOK_TIMEOUT),
      });

      const responseBody = await response.text().catch(() => '');

      if (response.ok) {
        await db.webhookDelivery.update({
          where: { id: delivery.id },
          data: {
            statusCode: response.status,
            response: responseBody.substring(0, 1000),
            success: true,
            nextRetryAt: null,
          },
        });

        // Reset webhook failure count on successful retry
        await db.webhook.update({
          where: { id: delivery.webhookId },
          data: {
            lastFiredAt: new Date(),
            failureCount: 0,
          },
        });
      } else {
        // Still failing
        const nextRetry = newRetryCount < MAX_RETRIES
          ? calculateNextRetry(newRetryCount)
          : null;

        await db.webhookDelivery.update({
          where: { id: delivery.id },
          data: {
            statusCode: response.status,
            response: responseBody.substring(0, 1000),
            retryCount: newRetryCount,
            nextRetryAt: nextRetry,
          },
        });

        await incrementFailureCount(delivery.webhookId);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const nextRetry = newRetryCount < MAX_RETRIES
        ? calculateNextRetry(newRetryCount)
        : null;

      await db.webhookDelivery.update({
        where: { id: delivery.id },
        data: {
          statusCode: 0,
          response: errorMessage.substring(0, 1000),
          retryCount: newRetryCount,
          nextRetryAt: nextRetry,
        },
      });

      await incrementFailureCount(delivery.webhookId);
    }
  }
}

// ============ HELPER FUNCTIONS ============

/**
 * Compute an HMAC-SHA256 signature for a payload.
 */
function computeHmacSignature(payload: string, secret: string): string {
  const hmac = createHmac('sha256', secret);
  hmac.update(payload);
  return `sha256=${hmac.digest('hex')}`;
}

/**
 * Timing-safe string comparison to prevent timing attacks.
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    // Still do a comparison to avoid leaking length info
    createHmac('sha256', a).update(b).digest();
    return false;
  }

  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

/**
 * Calculate the next retry timestamp using exponential backoff with jitter.
 * Formula: baseDelay * 2^retryCount + random jitter
 */
function calculateNextRetry(retryCount: number): Date {
  const exponentialDelay = Math.min(
    BASE_RETRY_DELAY * Math.pow(2, retryCount),
    MAX_RETRY_DELAY
  );
  // Add jitter: random 0-30% of the delay
  const jitter = Math.random() * exponentialDelay * 0.3;
  const totalDelay = exponentialDelay + jitter;

  return new Date(Date.now() + totalDelay);
}

/**
 * Generate a unique webhook secret using cryptographically secure random bytes.
 */
function generateWebhookSecret(): string {
  return `whsec_${randomBytes(32).toString('hex')}`;
}

/**
 * Generate a unique delivery ID.
 */
function generateDeliveryId(): string {
  return `del_${randomBytes(16).toString('hex')}`;
}
