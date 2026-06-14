// ============ SEO UTILITY LIBRARY ============
// Comprehensive SEO utilities for ShopBD eCommerce Platform

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://shopbd.com';
const SITE_NAME = 'ShopBD';
const DEFAULT_DESCRIPTION =
  "Bangladesh's leading online shopping destination. Discover electronics, fashion, home & living, beauty, and more at unbeatable prices.";
const DEFAULT_KEYWORDS = [
  'ShopBD',
  'eCommerce',
  'Bangladesh',
  'Online Shopping',
  'Electronics',
  'Fashion',
  'Home & Living',
  'Beauty',
  'Deals',
  'Free Delivery',
];

// ============ TYPES ============

interface MetaTagOptions {
  title?: string;
  description?: string;
  keywords?: string[];
  canonicalPath?: string;
  noIndex?: boolean;
  noFollow?: boolean;
}

interface OpenGraphOptions {
  title?: string;
  description?: string;
  url?: string;
  type?: 'website' | 'product' | 'article' | 'profile';
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  siteName?: string;
  locale?: string;
}

interface TwitterCardOptions {
  card?: 'summary' | 'summary_large_image' | 'app' | 'player';
  title?: string;
  description?: string;
  image?: string;
  site?: string;
  creator?: string;
}

interface ProductSeoData {
  name: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number | null;
  currency?: string;
  image?: string | null;
  sku?: string;
  brand?: string | null;
  category?: string | null;
  inStock?: boolean;
  rating?: { value: number; count: number };
  reviews?: Array<{ rating: number }>;
}

interface ArticleSeoData {
  title: string;
  slug: string;
  excerpt?: string | null;
  featuredImage?: string | null;
  author?: string | null;
  publishedAt?: string | null;
  modifiedAt?: string | null;
  category?: string | null;
  tags?: string[];
}

interface BreadcrumbItem {
  name: string;
  url: string;
}

// ============ HELPER ============

function safeString(val: unknown): string | undefined {
  if (val == null) return undefined;
  return String(val);
}

// ============ CANONICAL URL ============

export function canonicalUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${cleanPath}`;
}

// ============ META TAGS ============

export function generateMetaTags(options: MetaTagOptions = {}) {
  const {
    title = `${SITE_NAME} - Premium eCommerce Platform`,
    description = DEFAULT_DESCRIPTION,
    keywords = DEFAULT_KEYWORDS,
    canonicalPath,
    noIndex = false,
    noFollow = false,
  } = options;

  const robots: string[] = [];
  if (noIndex) robots.push('noindex');
  else robots.push('index');
  if (noFollow) robots.push('nofollow');
  else robots.push('follow');

  return {
    title,
    description,
    keywords: keywords.join(', '),
    canonical: canonicalPath ? canonicalUrl(canonicalPath) : undefined,
    robots: robots.join(', '),
  };
}

// ============ OPEN GRAPH ============

export function generateOpenGraph(options: OpenGraphOptions = {}) {
  const {
    title = `${SITE_NAME} - Premium eCommerce Platform`,
    description = DEFAULT_DESCRIPTION,
    url,
    type = 'website',
    image,
    imageWidth = 1200,
    imageHeight = 630,
    siteName = SITE_NAME,
    locale = 'en_US',
  } = options;

  return {
    'og:title': title,
    'og:description': description,
    'og:url': url || SITE_URL,
    'og:type': type,
    'og:image': image || `${SITE_URL}/og-default.png`,
    'og:image:width': safeString(imageWidth),
    'og:image:height': safeString(imageHeight),
    'og:site_name': siteName,
    'og:locale': locale,
  };
}

// ============ TWITTER CARD ============

export function generateTwitterCard(options: TwitterCardOptions = {}) {
  const {
    card = 'summary_large_image',
    title = `${SITE_NAME} - Premium eCommerce Platform`,
    description = DEFAULT_DESCRIPTION,
    image,
    site = '@shopbd',
    creator,
  } = options;

  return {
    'twitter:card': card,
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image || `${SITE_URL}/og-default.png`,
    'twitter:site': site,
    ...(creator ? { 'twitter:creator': creator } : {}),
  };
}

// ============ JSON-LD SCHEMAS ============

export function generateJsonLd(
  type: 'Product' | 'Article' | 'BreadcrumbList' | 'Organization' | 'WebSite',
  data: Record<string, unknown>
): Record<string, unknown> {
  const context = 'https://schema.org';
  switch (type) {
    case 'Product':
      return generateProductSchema(data as unknown as ProductSeoData);
    case 'Article':
      return generateArticleSchema(data as unknown as ArticleSeoData);
    case 'BreadcrumbList':
      return generateBreadcrumbSchema(data.items as BreadcrumbItem[]);
    case 'Organization':
      return generateOrganizationSchema();
    case 'WebSite':
      return generateWebSiteSchema();
    default:
      return { '@context': context, '@type': type, ...data };
  }
}

// ---- WebSite Schema ----

function generateWebSiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/shop?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

// ---- Organization Schema ----

export function generateOrganizationSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description: DEFAULT_DESCRIPTION,
    foundingDate: '2024',
    foundingLocation: {
      '@type': 'Place',
      name: 'Dhaka, Bangladesh',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+880-1XXX-XXXXXX',
        contactType: 'customer service',
        availableLanguage: ['English', 'Bengali'],
        areaServed: 'BD',
      },
    ],
    sameAs: [
      'https://facebook.com/shopbd',
      'https://twitter.com/shopbd',
      'https://instagram.com/shopbd',
      'https://linkedin.com/company/shopbd',
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Gulshan Avenue',
      addressLocality: 'Dhaka',
      addressCountry: 'BD',
    },
  };
}

// ---- Breadcrumb Schema ----

export function generateBreadcrumbSchema(
  items: BreadcrumbItem[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : canonicalUrl(item.url),
    })),
  };
}

// ---- Product Schema ----

export function generateProductSchema(
  product: ProductSeoData
): Record<string, unknown> {
  const priceValidUntil = new Date();
  priceValidUntil.setFullYear(priceValidUntil.getFullYear() + 1);

  const avgRating =
    product.rating?.value ??
    (product.reviews && product.reviews.length > 0
      ? product.reviews.reduce((s, r) => s + r.rating, 0) /
        product.reviews.length
      : undefined);

  const reviewCount =
    product.rating?.count ?? product.reviews?.length ?? 0;

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    url: canonicalUrl(`/product/${product.slug}`),
    sku: product.sku || product.slug,
    image: product.image
      ? product.image.startsWith('http')
        ? product.image
        : `${SITE_URL}${product.image}`
      : undefined,
    brand: product.brand
      ? { '@type': 'Brand', name: product.brand }
      : undefined,
    category: product.category || undefined,
    offers: {
      '@type': 'Offer',
      url: canonicalUrl(`/product/${product.slug}`),
      priceCurrency: product.currency || 'BDT',
      price: product.price,
      priceValidUntil: priceValidUntil.toISOString().split('T')[0],
      availability:
        product.inStock !== false
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: SITE_NAME,
      },
      ...(product.comparePrice
        ? {
            highPrice: product.comparePrice,
            priceCurrency: product.currency || 'BDT',
          }
        : {}),
    },
  };

  if (avgRating && reviewCount > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Math.round(avgRating * 10) / 10,
      reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  // Remove undefined values
  return JSON.parse(JSON.stringify(schema));
}

// ---- Article Schema ----

export function generateArticleSchema(
  post: ArticleSeoData
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt || '',
    image: post.featuredImage
      ? post.featuredImage.startsWith('http')
        ? post.featuredImage
        : `${SITE_URL}${post.featuredImage}`
      : undefined,
    url: canonicalUrl(`/blog/${post.slug}`),
    author: post.author
      ? { '@type': 'Person', name: post.author }
      : { '@type': 'Organization', name: SITE_NAME },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
      },
    },
    datePublished: post.publishedAt || undefined,
    dateModified: post.modifiedAt || post.publishedAt || undefined,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl(`/blog/${post.slug}`),
    },
    keywords: post.tags?.join(', ') || undefined,
    articleSection: post.category || undefined,
  };
}

// ============ COMPOSITE HELPERS ============

/** Build full SEO payload for a product page */
export function buildProductSeo(product: ProductSeoData) {
  const title = `${product.name} - ${SITE_NAME}`;
  const description =
    product.description.length > 160
      ? product.description.slice(0, 157) + '...'
      : product.description;
  const image = product.image
    ? product.image.startsWith('http')
      ? product.image
      : `${SITE_URL}${product.image}`
    : undefined;

  return {
    meta: generateMetaTags({
      title,
      description,
      keywords: [
        product.name,
        product.brand || '',
        product.category || '',
        ...DEFAULT_KEYWORDS.slice(0, 4),
      ].filter(Boolean),
      canonicalPath: `/product/${product.slug}`,
    }),
    og: generateOpenGraph({
      title,
      description,
      type: 'product',
      url: canonicalUrl(`/product/${product.slug}`),
      image,
    }),
    twitter: generateTwitterCard({
      title,
      description,
      image,
    }),
    jsonLd: generateProductSchema(product),
    breadcrumbs: generateBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Shop', url: '/shop' },
      ...(product.category
        ? [{ name: product.category, url: `/shop?category=${product.category}` }]
        : []),
      { name: product.name, url: `/product/${product.slug}` },
    ]),
  };
}

/** Build full SEO payload for a blog article */
export function buildArticleSeo(post: ArticleSeoData) {
  const title = `${post.title} - ${SITE_NAME} Blog`;
  const description =
    post.excerpt && post.excerpt.length > 160
      ? post.excerpt.slice(0, 157) + '...'
      : post.excerpt || DEFAULT_DESCRIPTION;
  const image = post.featuredImage
    ? post.featuredImage.startsWith('http')
      ? post.featuredImage
      : `${SITE_URL}${post.featuredImage}`
    : undefined;

  return {
    meta: generateMetaTags({
      title,
      description,
      keywords: [...(post.tags || []), ...DEFAULT_KEYWORDS.slice(0, 3)],
      canonicalPath: `/blog/${post.slug}`,
    }),
    og: generateOpenGraph({
      title,
      description,
      type: 'article',
      url: canonicalUrl(`/blog/${post.slug}`),
      image,
    }),
    twitter: generateTwitterCard({
      title,
      description,
      image,
    }),
    jsonLd: generateArticleSchema(post),
    breadcrumbs: generateBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Blog', url: '/blog' },
      ...(post.category
        ? [{ name: post.category, url: `/blog?category=${post.category}` }]
        : []),
      { name: post.title, url: `/blog/${post.slug}` },
    ]),
  };
}

/** Build full SEO payload for a category page */
export function buildCategorySeo(
  category: { name: string; slug: string; description?: string | null; metaTitle?: string | null; metaDescription?: string | null }
) {
  const title = category.metaTitle || `${category.name} - ${SITE_NAME}`;
  const description =
    category.metaDescription ||
    category.description ||
    `Shop ${category.name} at ${SITE_NAME}. Best prices and fast delivery across Bangladesh.`;

  return {
    meta: generateMetaTags({
      title,
      description: description.length > 160 ? description.slice(0, 157) + '...' : description,
      keywords: [category.name, ...DEFAULT_KEYWORDS.slice(0, 4)],
      canonicalPath: `/shop?category=${category.slug}`,
    }),
    og: generateOpenGraph({
      title,
      description: description.length > 160 ? description.slice(0, 157) + '...' : description,
      url: canonicalUrl(`/shop?category=${category.slug}`),
    }),
    twitter: generateTwitterCard({ title, description: description.length > 160 ? description.slice(0, 157) + '...' : description }),
    breadcrumbs: generateBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Shop', url: '/shop' },
      { name: category.name, url: `/shop?category=${category.slug}` },
    ]),
  };
}

/** Build homepage SEO payload */
export function buildHomeSeo() {
  return {
    meta: generateMetaTags({
      title: `${SITE_NAME} - Premium eCommerce Platform | Best Online Shopping in Bangladesh`,
      description: DEFAULT_DESCRIPTION,
      canonicalPath: '/',
    }),
    og: generateOpenGraph({
      title: `${SITE_NAME} - Premium eCommerce Platform`,
      description: DEFAULT_DESCRIPTION,
      url: SITE_URL,
    }),
    twitter: generateTwitterCard({
      title: `${SITE_NAME} - Premium eCommerce Platform`,
      description: DEFAULT_DESCRIPTION,
    }),
    jsonLd: generateOrganizationSchema(),
    websiteJsonLd: generateWebSiteSchema(),
  };
}
