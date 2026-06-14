export interface PluginItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  version: string;
  author: string;
  category: string;
  price: number;
  rating: number;
  downloads: number;
  isInstalled: boolean;
  icon: string | null;
  screenshots?: string[];
  reviews?: { author: string; rating: number; comment: string }[];
}

export interface InstalledPlugin {
  id: string;
  pluginId: string;
  name: string;
  version: string;
  isEnabled: boolean;
  config: Record<string, unknown>;
  installedAt: string;
  updateAvailable?: boolean;
  latestVersion?: string;
  plugin?: { description: string; author: string; icon: string | null };
}

export interface ThemeItem {
  id: string;
  name: string;
  description: string;
  author: string;
  preview: string | null;
  price: number;
  rating: number;
  downloads: number;
  isInstalled: boolean;
  category: string;
}

export type MarketplaceSection =
  | 'marketplace'
  | 'marketplace-plugins'
  | 'marketplace-installed';
