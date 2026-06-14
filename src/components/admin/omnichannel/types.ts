export interface ChannelIntegration {
  id: string;
  platform: string;
  name: string;
  status: string;
  credentials: string | null;
  settings: string | null;
  lastSyncAt: string | null;
  syncErrors: number;
  createdAt: string;
  updatedAt: string;
  _count?: { syncLogs: number };
  syncLogs?: { id: string; syncType: string; status: string; createdAt: string }[];
}

export interface ChannelSyncLog {
  id: string;
  integrationId: string;
  syncType: string;
  status: string;
  recordsTotal: number;
  recordsSynced: number;
  errors: string | null;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
  integration?: { id: string; platform: string; name: string };
}

export interface ChannelProduct {
  id: string;
  integrationId: string;
  productId: string;
  channelId: string;
  channelData: string | null;
  syncStatus: string;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type OmnichannelSection =
  | 'omnichannel'
  | 'omnichannel-channels'
  | 'omnichannel-product-sync'
  | 'omnichannel-order-sync'
  | 'omnichannel-sync-logs';

export const PLATFORM_CONFIG = [
  { value: 'amazon', label: 'Amazon', desc: 'Sell on the world\'s largest marketplace', color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300', icon: '🛒' },
  { value: 'ebay', label: 'eBay', desc: 'Reach millions of buyers on eBay', color: 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300', icon: '🏷️' },
  { value: 'facebook', label: 'Facebook Shop', desc: 'Sell directly on Facebook', color: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300', icon: '📘' },
  { value: 'instagram', label: 'Instagram Shopping', desc: 'Tag products in your posts', color: 'bg-pink-100 text-pink-700 dark:bg-pink-950/30 dark:text-pink-300', icon: '📸' },
  { value: 'tiktok', label: 'TikTok Shop', desc: 'Sell through short-form video', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300', icon: '🎵' },
  { value: 'whatsapp', label: 'WhatsApp Business', desc: 'Connect with customers via WhatsApp', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300', icon: '💬' },
] as const;
