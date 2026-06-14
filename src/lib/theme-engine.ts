// ============ THEME BUILDER ENGINE ============
// Production-ready theme management with CSS generation,
// section/header/footer configuration, custom CSS validation,
// and theme application from the marketplace

import { cache } from '@/lib/cache';
import { db } from '@/lib/db';

// ============ TYPES ============

export interface SectionConfig {
  id: string;
  type: string; // hero, products, categories, banner, slider, custom_html
  props: Record<string, any>;
  isActive: boolean;
  sortOrder: number;
}

export interface HeaderConfig {
  style: string;
  showSearch: boolean;
  showCategories: boolean;
  showCart: boolean;
  logoPosition: string;
  topBarEnabled: boolean;
  topBarContent: string;
}

export interface FooterConfig {
  style: string;
  columns: FooterColumn[];
  showNewsletter: boolean;
  showSocial: boolean;
  copyrightText: string;
}

export interface FooterColumn {
  title: string;
  links: { label: string; url: string }[];
}

export interface ThemeConfigOutput {
  id: string;
  tenantId: string;
  themeId: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  headingFont: string;
  borderRadius: string;
  layoutStyle: string;
  headerStyle: string;
  footerStyle: string;
  customCSS: string | null;
  customJS: string | null;
  sections: Record<string, unknown>;
  headerConfig: HeaderConfig;
  footerConfig: FooterConfig;
  homepageConfig: SectionConfig[];
}

// ============ DEFAULT CONFIGS ============

const DEFAULT_HEADER_CONFIG: HeaderConfig = {
  style: 'standard',
  showSearch: true,
  showCategories: true,
  showCart: true,
  logoPosition: 'left',
  topBarEnabled: false,
  topBarContent: '',
};

const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  style: 'standard',
  columns: [],
  showNewsletter: true,
  showSocial: true,
  copyrightText: `© ${new Date().getFullYear()} ShopBD. All rights reserved.`,
};

const DEFAULT_HOMEPAGE_SECTIONS: SectionConfig[] = [
  {
    id: 'hero-1',
    type: 'hero',
    props: {
      title: 'Welcome to Our Store',
      subtitle: 'Discover amazing products',
      backgroundImage: null,
      ctaText: 'Shop Now',
      ctaUrl: '/products',
    },
    isActive: true,
    sortOrder: 0,
  },
  {
    id: 'categories-1',
    type: 'categories',
    props: {
      title: 'Shop by Category',
      layout: 'grid',
      columns: 4,
      showCounts: true,
    },
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'products-1',
    type: 'products',
    props: {
      title: 'Featured Products',
      layout: 'grid',
      columns: 4,
      limit: 8,
      sortBy: 'featured',
    },
    isActive: true,
    sortOrder: 2,
  },
];

// ============ DANGEROUS CSS PATTERNS ============

const DANGEROUS_CSS_PATTERNS = [
  /javascript\s*:/i,
  /expression\s*\(/i,
  /@import\s+url\s*\(/i,
  /behavior\s*:/i,
  /-moz-binding\s*:/i,
  /\/\*[\s\S]*?\*\//g, // We allow comments but strip them for validation
];

// ============ THEME CONFIG OPERATIONS ============

/**
 * Get the theme configuration for a tenant.
 * Returns parsed JSON fields or null if no config exists.
 */
export async function getThemeConfig(tenantId: string): Promise<ThemeConfigOutput | null> {
  const cacheKey = `theme:config:${tenantId}`;
  const cached = cache.get<ThemeConfigOutput>(cacheKey);
  if (cached) return cached;

  const config = await db.tenantThemeConfig.findUnique({
    where: { tenantId },
  });

  if (!config) return null;

  const result = parseThemeConfig(config);
  cache.set(cacheKey, result, 10 * 60 * 1000);
  return result;
}

/**
 * Update the theme configuration for a tenant.
 * Only provided fields will be updated; JSON fields are merged.
 */
export async function updateThemeConfig(
  tenantId: string,
  config: Partial<{
    themeId: string;
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily: string;
    headingFont: string;
    borderRadius: string;
    layoutStyle: string;
    headerStyle: string;
    footerStyle: string;
    customCSS: string | null;
    customJS: string | null;
    sections: Record<string, unknown>;
    headerConfig: HeaderConfig;
    footerConfig: FooterConfig;
    homepageConfig: SectionConfig[];
  }>
) {
  // Validate custom CSS if provided
  if (config.customCSS !== undefined && config.customCSS !== null) {
    const validation = validateCustomCSS(config.customCSS);
    if (!validation.valid) {
      throw new Error(`Invalid custom CSS: ${validation.errors.join(', ')}`);
    }
  }

  // Validate colors if provided
  const colorFields = ['primaryColor', 'secondaryColor', 'accentColor', 'backgroundColor', 'textColor'] as const;
  for (const field of colorFields) {
    if ((config as Record<string, string>)[field] && !isValidColor((config as Record<string, string>)[field])) {
      throw new Error(`Invalid color value for ${field}`);
    }
  }

  // Prepare update data, serializing JSON fields
  const updateData: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(config)) {
    if (key === 'sections' || key === 'headerConfig' || key === 'footerConfig' || key === 'homepageConfig') {
      updateData[key] = JSON.stringify(value);
    } else {
      updateData[key] = value;
    }
  }

  const updated = await db.tenantThemeConfig.upsert({
    where: { tenantId },
    update: updateData,
    create: {
      tenantId,
      themeId: (config.themeId as string) || 'default',
      primaryColor: (config.primaryColor as string) || '#f59e0b',
      secondaryColor: (config.secondaryColor as string) || '#10b981',
      accentColor: (config.accentColor as string) || '#8b5cf6',
      backgroundColor: (config.backgroundColor as string) || '#ffffff',
      textColor: (config.textColor as string) || '#1f2937',
      fontFamily: (config.fontFamily as string) || 'Inter',
      headingFont: (config.headingFont as string) || 'Inter',
      borderRadius: (config.borderRadius as string) || '8px',
      layoutStyle: (config.layoutStyle as string) || 'fullwidth',
      headerStyle: (config.headerStyle as string) || 'standard',
      footerStyle: (config.footerStyle as string) || 'standard',
      customCSS: config.customCSS ?? null,
      customJS: config.customJS ?? null,
      sections: JSON.stringify(config.sections || {}),
      headerConfig: JSON.stringify(config.headerConfig || DEFAULT_HEADER_CONFIG),
      footerConfig: JSON.stringify(config.footerConfig || DEFAULT_FOOTER_CONFIG),
      homepageConfig: JSON.stringify(config.homepageConfig || DEFAULT_HOMEPAGE_SECTIONS),
    },
  });

  cache.invalidatePattern(`theme:*${tenantId}*`);

  return parseThemeConfig(updated);
}

/**
 * Reset a tenant's theme configuration to defaults.
 */
export async function resetThemeConfig(tenantId: string) {
  const reset = await db.tenantThemeConfig.upsert({
    where: { tenantId },
    update: {
      themeId: 'default',
      primaryColor: '#f59e0b',
      secondaryColor: '#10b981',
      accentColor: '#8b5cf6',
      backgroundColor: '#ffffff',
      textColor: '#1f2937',
      fontFamily: 'Inter',
      headingFont: 'Inter',
      borderRadius: '8px',
      layoutStyle: 'fullwidth',
      headerStyle: 'standard',
      footerStyle: 'standard',
      customCSS: null,
      customJS: null,
      sections: JSON.stringify({}),
      headerConfig: JSON.stringify(DEFAULT_HEADER_CONFIG),
      footerConfig: JSON.stringify(DEFAULT_FOOTER_CONFIG),
      homepageConfig: JSON.stringify(DEFAULT_HOMEPAGE_SECTIONS),
    },
    create: {
      tenantId,
      themeId: 'default',
      primaryColor: '#f59e0b',
      secondaryColor: '#10b981',
      accentColor: '#8b5cf6',
      backgroundColor: '#ffffff',
      textColor: '#1f2937',
      fontFamily: 'Inter',
      headingFont: 'Inter',
      borderRadius: '8px',
      layoutStyle: 'fullwidth',
      headerStyle: 'standard',
      footerStyle: 'standard',
      sections: JSON.stringify({}),
      headerConfig: JSON.stringify(DEFAULT_HEADER_CONFIG),
      footerConfig: JSON.stringify(DEFAULT_FOOTER_CONFIG),
      homepageConfig: JSON.stringify(DEFAULT_HOMEPAGE_SECTIONS),
    },
  });

  cache.invalidatePattern(`theme:*${tenantId}*`);

  return parseThemeConfig(reset);
}

// ============ MARKETPLACE THEMES ============

/**
 * Get all available themes from the marketplace.
 */
export async function getAvailableThemes() {
  const cacheKey = 'theme:available:all';
  const cached = cache.get<Awaited<ReturnType<typeof db.theme.findMany>>>(cacheKey);
  if (cached) return cached;

  const themes = await db.theme.findMany({
    where: { isActive: true },
    orderBy: [{ category: 'asc' }, { downloads: 'desc' }],
  });

  cache.set(cacheKey, themes, 30 * 60 * 1000);
  return themes;
}

/**
 * Apply a marketplace theme to a tenant.
 * Merges the theme's default config with the tenant's existing config.
 */
export async function applyTheme(tenantId: string, themeId: string) {
  const theme = await db.theme.findUnique({ where: { id: themeId } });
  if (!theme) throw new Error('Theme not found');
  if (!theme.isActive) throw new Error('Theme is not available');

  // Parse theme's default configuration
  const themeDefaults: Record<string, unknown> = JSON.parse(theme.config || '{}');
  const themeSections: SectionConfig[] = JSON.parse(theme.sections || '[]');

  // Apply theme to tenant
  const updateData: Record<string, unknown> = {
    themeId: theme.id,
  };

  // Apply theme defaults for color/font/layout fields
  if (themeDefaults.primaryColor) updateData.primaryColor = themeDefaults.primaryColor;
  if (themeDefaults.secondaryColor) updateData.secondaryColor = themeDefaults.secondaryColor;
  if (themeDefaults.accentColor) updateData.accentColor = themeDefaults.accentColor;
  if (themeDefaults.backgroundColor) updateData.backgroundColor = themeDefaults.backgroundColor;
  if (themeDefaults.textColor) updateData.textColor = themeDefaults.textColor;
  if (themeDefaults.fontFamily) updateData.fontFamily = themeDefaults.fontFamily;
  if (themeDefaults.headingFont) updateData.headingFont = themeDefaults.headingFont;
  if (themeDefaults.borderRadius) updateData.borderRadius = themeDefaults.borderRadius;
  if (themeDefaults.layoutStyle) updateData.layoutStyle = themeDefaults.layoutStyle;
  if (themeDefaults.headerStyle) updateData.headerStyle = themeDefaults.headerStyle;
  if (themeDefaults.footerStyle) updateData.footerStyle = themeDefaults.footerStyle;

  // Apply theme sections as homepage config
  if (themeSections.length > 0) {
    updateData.homepageConfig = JSON.stringify(themeSections);
  }

  // Apply header/footer config from theme
  if (themeDefaults.headerConfig) {
    updateData.headerConfig = JSON.stringify(themeDefaults.headerConfig);
  }
  if (themeDefaults.footerConfig) {
    updateData.footerConfig = JSON.stringify(themeDefaults.footerConfig);
  }

  const updated = await db.tenantThemeConfig.upsert({
    where: { tenantId },
    update: updateData,
    create: {
      tenantId,
      themeId: theme.id,
      primaryColor: (themeDefaults.primaryColor as string) || '#f59e0b',
      secondaryColor: (themeDefaults.secondaryColor as string) || '#10b981',
      accentColor: (themeDefaults.accentColor as string) || '#8b5cf6',
      backgroundColor: (themeDefaults.backgroundColor as string) || '#ffffff',
      textColor: (themeDefaults.textColor as string) || '#1f2937',
      fontFamily: (themeDefaults.fontFamily as string) || 'Inter',
      headingFont: (themeDefaults.headingFont as string) || 'Inter',
      borderRadius: (themeDefaults.borderRadius as string) || '8px',
      layoutStyle: (themeDefaults.layoutStyle as string) || 'fullwidth',
      headerStyle: (themeDefaults.headerStyle as string) || 'standard',
      footerStyle: (themeDefaults.footerStyle as string) || 'standard',
      sections: JSON.stringify({}),
      headerConfig: JSON.stringify(themeDefaults.headerConfig || DEFAULT_HEADER_CONFIG),
      footerConfig: JSON.stringify(themeDefaults.footerConfig || DEFAULT_FOOTER_CONFIG),
      homepageConfig: JSON.stringify(themeSections.length > 0 ? themeSections : DEFAULT_HOMEPAGE_SECTIONS),
    },
  });

  // Increment theme download count
  await db.theme.update({
    where: { id: themeId },
    data: { downloads: { increment: 1 } },
  });

  cache.invalidatePattern(`theme:*${tenantId}*`);
  cache.invalidatePattern('theme:available:*');

  return parseThemeConfig(updated);
}

// ============ SECTION / HEADER / FOOTER UPDATES ============

/**
 * Update the homepage sections configuration for a tenant.
 */
export async function updateHomepageSections(
  tenantId: string,
  sections: SectionConfig[]
) {
  // Validate sections
  for (const section of sections) {
    if (!section.id || !section.type) {
      throw new Error('Each section must have an id and type');
    }
    const validTypes = ['hero', 'products', 'categories', 'banner', 'slider', 'custom_html'];
    if (!validTypes.includes(section.type)) {
      throw new Error(`Invalid section type: ${section.type}. Must be one of: ${validTypes.join(', ')}`);
    }
  }

  // Sort by sortOrder
  const sorted = [...sections].sort((a, b) => a.sortOrder - b.sortOrder);

  await db.tenantThemeConfig.upsert({
    where: { tenantId },
    update: {
      homepageConfig: JSON.stringify(sorted),
    },
    create: {
      tenantId,
      themeId: 'default',
      homepageConfig: JSON.stringify(sorted),
      sections: JSON.stringify({}),
      headerConfig: JSON.stringify(DEFAULT_HEADER_CONFIG),
      footerConfig: JSON.stringify(DEFAULT_FOOTER_CONFIG),
    },
  });

  cache.invalidatePattern(`theme:*${tenantId}*`);
}

/**
 * Update the header configuration for a tenant.
 */
export async function updateHeaderConfig(
  tenantId: string,
  config: HeaderConfig
) {
  // Validate header config
  const validStyles = ['standard', 'minimal', 'mega'];
  if (!validStyles.includes(config.style)) {
    throw new Error(`Invalid header style: ${config.style}. Must be one of: ${validStyles.join(', ')}`);
  }

  const validPositions = ['left', 'center', 'right'];
  if (!validPositions.includes(config.logoPosition)) {
    throw new Error(`Invalid logo position: ${config.logoPosition}. Must be one of: ${validPositions.join(', ')}`);
  }

  await db.tenantThemeConfig.upsert({
    where: { tenantId },
    update: {
      headerConfig: JSON.stringify(config),
      headerStyle: config.style,
    },
    create: {
      tenantId,
      themeId: 'default',
      headerStyle: config.style,
      headerConfig: JSON.stringify(config),
      sections: JSON.stringify({}),
      footerConfig: JSON.stringify(DEFAULT_FOOTER_CONFIG),
      homepageConfig: JSON.stringify(DEFAULT_HOMEPAGE_SECTIONS),
    },
  });

  cache.invalidatePattern(`theme:*${tenantId}*`);
}

/**
 * Update the footer configuration for a tenant.
 */
export async function updateFooterConfig(
  tenantId: string,
  config: FooterConfig
) {
  // Validate footer config
  const validStyles = ['standard', 'minimal', 'extended'];
  if (!validStyles.includes(config.style)) {
    throw new Error(`Invalid footer style: ${config.style}. Must be one of: ${validStyles.join(', ')}`);
  }

  // Validate columns
  if (config.columns.length > 5) {
    throw new Error('Footer cannot have more than 5 columns');
  }

  await db.tenantThemeConfig.upsert({
    where: { tenantId },
    update: {
      footerConfig: JSON.stringify(config),
      footerStyle: config.style,
    },
    create: {
      tenantId,
      themeId: 'default',
      footerStyle: config.style,
      footerConfig: JSON.stringify(config),
      sections: JSON.stringify({}),
      headerConfig: JSON.stringify(DEFAULT_HEADER_CONFIG),
      homepageConfig: JSON.stringify(DEFAULT_HOMEPAGE_SECTIONS),
    },
  });

  cache.invalidatePattern(`theme:*${tenantId}*`);
}

// ============ CSS VALIDATION & GENERATION ============

/**
 * Validate custom CSS for security issues.
 * Returns an object with valid flag and any error messages.
 */
export function validateCustomCSS(css: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!css || css.trim().length === 0) {
    return { valid: true, errors: [] };
  }

  // Check for dangerous patterns
  for (const pattern of DANGEROUS_CSS_PATTERNS) {
    if (pattern.test(css)) {
      const patternDesc = pattern.source.replace(/\\s/g, ' ').substring(0, 30);
      errors.push(`Potentially dangerous CSS pattern detected: ${patternDesc}`);
    }
  }

  // Check for unbalanced braces
  const openBraces = (css.match(/{/g) || []).length;
  const closeBraces = (css.match(/}/g) || []).length;
  if (openBraces !== closeBraces) {
    errors.push(`Unbalanced braces: ${openBraces} opening vs ${closeBraces} closing`);
  }

  // Check for extremely long selectors (potential DoS)
  const lines = css.split('\n');
  for (const line of lines) {
    if (line.length > 500) {
      errors.push('Extremely long line detected (potential DoS vector)');
      break;
    }
  }

  // Check total size limit (100KB)
  if (css.length > 100 * 1024) {
    errors.push('Custom CSS exceeds maximum size of 100KB');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Generate CSS custom properties from a theme configuration.
 * This outputs a :root block with CSS variables that can be used
 * throughout the tenant's storefront.
 */
export function generateThemeCSS(config: {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  headingFont: string;
  borderRadius: string;
  layoutStyle: string;
  customCSS?: string | null;
}): string {
  const maxContentWidth = config.layoutStyle === 'boxed' ? '1200px'
    : config.layoutStyle === 'sidebar' ? '1400px'
    : '100%';

  const css = `:root {
  /* Primary Colors */
  --color-primary: ${config.primaryColor};
  --color-primary-hover: ${adjustColor(config.primaryColor, -15)};
  --color-primary-light: ${adjustColor(config.primaryColor, 40)};
  --color-primary-foreground: ${getContrastColor(config.primaryColor)};

  /* Secondary Colors */
  --color-secondary: ${config.secondaryColor};
  --color-secondary-hover: ${adjustColor(config.secondaryColor, -15)};
  --color-secondary-light: ${adjustColor(config.secondaryColor, 40)};
  --color-secondary-foreground: ${getContrastColor(config.secondaryColor)};

  /* Accent Colors */
  --color-accent: ${config.accentColor};
  --color-accent-hover: ${adjustColor(config.accentColor, -15)};
  --color-accent-light: ${adjustColor(config.accentColor, 40)};
  --color-accent-foreground: ${getContrastColor(config.accentColor)};

  /* Background & Surface */
  --color-background: ${config.backgroundColor};
  --color-surface: ${adjustColor(config.backgroundColor, -5)};
  --color-surface-hover: ${adjustColor(config.backgroundColor, -10)};

  /* Text Colors */
  --color-text: ${config.textColor};
  --color-text-secondary: ${adjustColor(config.textColor, 40)};
  --color-text-muted: ${adjustColor(config.textColor, 60)};
  --color-text-inverse: ${getContrastColor(config.backgroundColor)};

  /* Border */
  --color-border: ${adjustColor(config.backgroundColor, -15)};
  --color-border-hover: ${adjustColor(config.backgroundColor, -25)};

  /* Typography */
  --font-family-body: '${config.fontFamily}', system-ui, -apple-system, sans-serif;
  --font-family-heading: '${config.headingFont}', system-ui, -apple-system, sans-serif;

  /* Border Radius */
  --radius-sm: calc(${config.borderRadius} * 0.5);
  --radius-md: ${config.borderRadius};
  --radius-lg: calc(${config.borderRadius} * 1.5);
  --radius-xl: calc(${config.borderRadius} * 2);
  --radius-full: 9999px;

  /* Layout */
  --max-content-width: ${maxContentWidth};
  --layout-style: ${config.layoutStyle};

  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);

  /* Transitions */
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-normal: 250ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 350ms cubic-bezier(0.4, 0, 0.2, 1);
}

/* Base theme application */
body {
  font-family: var(--font-family-body);
  color: var(--color-text);
  background-color: var(--color-background);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-family-heading);
  color: var(--color-text);
}

/* Primary button */
.btn-primary {
  background-color: var(--color-primary);
  color: var(--color-primary-foreground);
  border-radius: var(--radius-md);
  transition: background-color var(--transition-fast);
}

.btn-primary:hover {
  background-color: var(--color-primary-hover);
}

/* Secondary button */
.btn-secondary {
  background-color: var(--color-secondary);
  color: var(--color-secondary-foreground);
  border-radius: var(--radius-md);
  transition: background-color var(--transition-fast);
}

.btn-secondary:hover {
  background-color: var(--color-secondary-hover);
}

/* Card styles */
.card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  transition: box-shadow var(--transition-normal), border-color var(--transition-fast);
}

.card:hover {
  border-color: var(--color-border-hover);
  box-shadow: var(--shadow-md);
}

/* Input styles */
.input {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
  background-color: var(--color-background);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}

.input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-light);
}

/* Container */
.container {
  max-width: var(--max-content-width);
  margin: 0 auto;
  padding: 0 1rem;
}

@media (min-width: 640px) {
  .container { padding: 0 1.5rem; }
}

@media (min-width: 1024px) {
  .container { padding: 0 2rem; }
}
${config.customCSS ? `\n/* Custom CSS */\n${config.customCSS}` : ''}`;

  return css;
}

// ============ HELPER FUNCTIONS ============

/**
 * Parse a Prisma TenantThemeConfig record into a clean ThemeConfigOutput.
 */
function parseThemeConfig(config: {
  id: string;
  tenantId: string;
  themeId: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  headingFont: string;
  borderRadius: string;
  layoutStyle: string;
  headerStyle: string;
  footerStyle: string;
  customCSS: string | null;
  customJS: string | null;
  sections: string;
  headerConfig: string;
  footerConfig: string;
  homepageConfig: string;
}): ThemeConfigOutput {
  return {
    id: config.id,
    tenantId: config.tenantId,
    themeId: config.themeId,
    primaryColor: config.primaryColor,
    secondaryColor: config.secondaryColor,
    accentColor: config.accentColor,
    backgroundColor: config.backgroundColor,
    textColor: config.textColor,
    fontFamily: config.fontFamily,
    headingFont: config.headingFont,
    borderRadius: config.borderRadius,
    layoutStyle: config.layoutStyle,
    headerStyle: config.headerStyle,
    footerStyle: config.footerStyle,
    customCSS: config.customCSS,
    customJS: config.customJS,
    sections: safeJsonParse(config.sections, {}),
    headerConfig: safeJsonParse<HeaderConfig>(config.headerConfig, DEFAULT_HEADER_CONFIG),
    footerConfig: safeJsonParse<FooterConfig>(config.footerConfig, DEFAULT_FOOTER_CONFIG),
    homepageConfig: safeJsonParse<SectionConfig[]>(config.homepageConfig, DEFAULT_HOMEPAGE_SECTIONS),
  };
}

/**
 * Safely parse JSON with a fallback value.
 */
function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    const parsed = JSON.parse(json);
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Validate a CSS color value.
 */
function isValidColor(color: string): boolean {
  // Hex colors
  if (/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(color)) {
    return true;
  }
  // RGB/RGBA
  if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(?:,\s*[\d.]+\s*)?\)$/.test(color)) {
    return true;
  }
  // HSL/HSLA
  if (/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(?:,\s*[\d.]+\s*)?\)$/.test(color)) {
    return true;
  }
  // Named colors (common set)
  const namedColors = new Set([
    'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink',
    'black', 'white', 'gray', 'grey', 'brown', 'cyan', 'magenta',
    'transparent', 'currentColor', 'inherit',
  ]);
  if (namedColors.has(color.toLowerCase())) {
    return true;
  }
  return false;
}

/**
 * Adjust a hex color by lightening or darkening.
 * Positive amount = lighter, negative = darker.
 */
function adjustColor(hex: string, amount: number): string {
  // Handle non-hex colors gracefully
  if (!hex.startsWith('#')) return hex;

  let color = hex.replace('#', '');
  if (color.length === 3) {
    color = color.split('').map((c) => c + c).join('');
  }
  if (color.length === 8) {
    color = color.substring(0, 6); // strip alpha
  }
  if (color.length !== 6) return hex;

  const num = parseInt(color, 16);
  let r = (num >> 16) + amount;
  let g = ((num >> 8) & 0x00ff) + amount;
  let b = (num & 0x0000ff) + amount;

  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));

  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Get a contrasting foreground color (black or white) for a given background.
 */
function getContrastColor(hex: string): string {
  if (!hex.startsWith('#')) return '#ffffff';

  let color = hex.replace('#', '');
  if (color.length === 3) {
    color = color.split('').map((c) => c + c).join('');
  }
  if (color.length === 8) {
    color = color.substring(0, 6);
  }
  if (color.length !== 6) return '#ffffff';

  const num = parseInt(color, 16);
  const r = num >> 16;
  const g = (num >> 8) & 0x00ff;
  const b = num & 0x0000ff;

  // Relative luminance (WCAG)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#000000' : '#ffffff';
}
