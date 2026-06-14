export interface ThemeConfigData {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  borderRadius: number;
  customCSS: string;
}

export interface SectionItem {
  id: string;
  type: string;
  title: string;
  enabled: boolean;
  settings: Record<string, unknown>;
}

export interface HeaderConfig {
  logo: string;
  navigationItems: Array<{ label: string; url: string }>;
  searchBar: boolean;
  cartIcon: boolean;
  announcementBar: { text: string; backgroundColor: string; link: string; enabled: boolean };
  stickyHeader: boolean;
}

export interface FooterConfig {
  columns: number;
  columnData: Array<{
    title: string;
    type: 'links' | 'text' | 'social' | 'newsletter';
    content: string;
  }>;
  socialLinks: Array<{ platform: string; url: string }>;
  paymentIcons: string[];
  copyrightText: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  preview: string;
  config: ThemeConfigData;
}

export type ThemeTab = 'overview' | 'config' | 'homepage' | 'header' | 'footer';
