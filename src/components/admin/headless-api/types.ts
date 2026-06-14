export interface ApiKeyItem {
  id: string;
  name: string;
  type: string;
  keyPrefix: string;
  permissions: string[];
  isActive: boolean;
  expiresAt: string | null;
  lastUsedAt: string | null;
  createdAt: string;
  usageCount: number;
}

export interface WebhookItem {
  id: string;
  url: string;
  events: string[];
  isActive: boolean;
  failureCount: number;
  successCount: number;
  lastDeliveryAt: string | null;
  createdAt: string;
  secret: string | null;
}

export interface Delivery {
  id: string;
  statusCode: number;
  duration: number;
  success: boolean;
  payload: string | null;
  response: string | null;
  createdAt: string;
}

export interface ApiEndpoint {
  method: string;
  path: string;
  description: string;
  auth: boolean;
}

export type HeadlessApiSection =
  | 'headless-api'
  | 'headless-api-keys'
  | 'headless-webhooks';
