// ============ IMAGE OPTIMIZATION UTILITIES ============

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://shopbd.com';

interface ImageOptimizationOptions {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'avif' | 'jpeg' | 'png';
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
}

// ============ OPTIMIZED IMAGE URL ============

/**
 * Generate an optimized image URL using Next.js Image Optimization API.
 * Falls back to the original URL if it's an external image that we can't optimize.
 */
export function getOptimizedImageUrl(
  url: string | null | undefined,
  options: ImageOptimizationOptions = {}
): string {
  if (!url) return '';

  // Already a data URL or SVG - return as-is
  if (url.startsWith('data:') || url.endsWith('.svg')) return url;

  const { width, height, quality = 75, format, fit } = options;

  // If it's a relative path, use Next.js image optimization
  if (url.startsWith('/')) {
    const params = new URLSearchParams();
    params.set('url', url);
    if (width) params.set('w', String(width));
    if (height) params.set('h', String(height));
    if (quality !== 75) params.set('q', String(quality));
    if (format) params.set('f', format);
    if (fit) params.set('fit', fit);
    return `/_next/image?${params.toString()}`;
  }

  // If it's an external URL, try to use Next.js optimization with the external URL
  if (url.startsWith('http')) {
    const params = new URLSearchParams();
    params.set('url', url);
    if (width) params.set('w', String(width));
    if (height) params.set('h', String(height));
    if (quality !== 75) params.set('q', String(quality));
    if (format) params.set('f', format);
    if (fit) params.set('fit', fit);
    return `/_next/image?${params.toString()}`;
  }

  return url;
}

// ============ BLUR PLACEHOLDER ============

/**
 * Generate a blur placeholder data URL.
 * Creates a small, blurred placeholder image that can be used
 * while the main image loads (Next.js blurDataURL pattern).
 */
export function getPlaceholder(width: number = 10, height: number = 10): string {
  // Generate a simple gray placeholder as base64 SVG
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="#e5e7eb"/>
    <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#9ca3af" font-size="${Math.max(width / 5, 2)}">⏳</text>
  </svg>`;

  const base64 = typeof Buffer !== 'undefined'
    ? Buffer.from(svg).toString('base64')
    : typeof btoa !== 'undefined'
      ? btoa(svg)
      : '';

  return `data:image/svg+xml;base64,${base64}`;
}

/**
 * Generate a colored blur placeholder
 */
export function getColoredPlaceholder(
  width: number = 10,
  height: number = 10,
  color: string = '#e5e7eb'
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="${color}"/>
  </svg>`;

  const base64 = typeof Buffer !== 'undefined'
    ? Buffer.from(svg).toString('base64')
    : typeof btoa !== 'undefined'
      ? btoa(svg)
      : '';

  return `data:image/svg+xml;base64,${base64}`;
}

// ============ RESPONSIVE SRCSET ============

/**
 * Generate a responsive srcset string for different viewport sizes.
 * Returns a comma-separated list of URLs with width descriptors.
 */
export function generateSrcSet(
  url: string | null | undefined,
  widths: number[] = [320, 640, 768, 1024, 1280, 1536]
): string {
  if (!url) return '';

  return widths
    .map((w) => {
      const optimizedUrl = getOptimizedImageUrl(url, { width: w, quality: 75 });
      return `${optimizedUrl} ${w}w`;
    })
    .join(', ');
}

/**
 * Generate sizes attribute for responsive images.
 * Defaults to common responsive breakpoints.
 */
export function generateSizes(
  breakpoints?: { maxWidth?: number; size: string }[]
): string {
  if (!breakpoints) {
    return '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw';
  }

  return breakpoints
    .map(({ maxWidth, size }) =>
      maxWidth ? `(max-width: ${maxWidth}px) ${size}` : size
    )
    .join(', ');
}

// ============ IMAGE PRELOAD ============

/**
 * Generate a <link rel="preload"> configuration for critical images.
 */
export function getImagePreloadConfig(
  url: string,
  options: ImageOptimizationOptions = {}
) {
  return {
    rel: 'preload' as const,
    as: 'image' as const,
    href: getOptimizedImageUrl(url, options),
    type: options.format === 'webp' ? 'image/webp' : options.format === 'avif' ? 'image/avif' : undefined,
  };
}

// ============ PRODUCT IMAGE HELPERS ============

/**
 * Parse the images JSON field from a product record
 */
export function parseProductImages(imagesJson: string | null | undefined): string[] {
  if (!imagesJson) return [];
  try {
    const parsed = JSON.parse(imagesJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Get the main product image or first available image
 */
export function getProductImage(
  mainImage: string | null | undefined,
  imagesJson: string | null | undefined
): string {
  if (mainImage) return mainImage;
  const images = parseProductImages(imagesJson);
  return images[0] || `${SITE_URL}/images/product-placeholder.png`;
}

/**
 * Generate srcset for a product image
 */
export function getProductImageSrcSet(
  imageUrl: string,
  widths: number[] = [320, 640, 1024]
): string {
  return generateSrcSet(imageUrl, widths);
}

// ============ VALIDATION ============

/**
 * Check if a URL points to a valid image
 */
export function isValidImageUrl(url: string): boolean {
  if (!url) return false;
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg'];
  const lowerUrl = url.toLowerCase().split('?')[0];
  return (
    imageExtensions.some((ext) => lowerUrl.endsWith(ext)) ||
    url.startsWith('data:image/') ||
    url.startsWith('/_next/image') ||
    url.includes('unsplash.com') ||
    url.includes('cloudinary.com') ||
    url.includes('imgur.com')
  );
}
