import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://shopbd.com';

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: number;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function entryToXml(entry: SitemapEntry): string {
  let xml = '  <url>\n';
  xml += `    <loc>${escapeXml(entry.loc)}</loc>\n`;
  if (entry.lastmod) xml += `    <lastmod>${entry.lastmod}</lastmod>\n`;
  if (entry.changefreq) xml += `    <changefreq>${entry.changefreq}</changefreq>\n`;
  if (entry.priority !== undefined) xml += `    <priority>${entry.priority.toFixed(1)}</priority>\n`;
  xml += '  </url>\n';
  return xml;
}

async function generateSitemapEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [];

  // Static pages
  entries.push(
    { loc: SITE_URL, lastmod: new Date().toISOString().split('T')[0], changefreq: 'daily', priority: 1.0 },
    { loc: `${SITE_URL}/shop`, lastmod: new Date().toISOString().split('T')[0], changefreq: 'daily', priority: 0.9 },
    { loc: `${SITE_URL}/blog`, lastmod: new Date().toISOString().split('T')[0], changefreq: 'weekly', priority: 0.7 }
  );

  try {
    // Products
    const products = await db.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    });
    for (const p of products) {
      entries.push({
        loc: `${SITE_URL}/product/${p.slug}`,
        lastmod: p.updatedAt.toISOString().split('T')[0],
        changefreq: 'weekly',
        priority: 0.8,
      });
    }

    // Categories
    const categories = await db.category.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    });
    for (const c of categories) {
      entries.push({
        loc: `${SITE_URL}/shop?category=${c.slug}`,
        lastmod: c.updatedAt.toISOString().split('T')[0],
        changefreq: 'weekly',
        priority: 0.7,
      });
    }

    // Brands
    const brands = await db.brand.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    });
    for (const b of brands) {
      entries.push({
        loc: `${SITE_URL}/shop?brand=${b.slug}`,
        lastmod: b.updatedAt.toISOString().split('T')[0],
        changefreq: 'monthly',
        priority: 0.6,
      });
    }

    // Blog posts
    const posts = await db.blogPost.findMany({
      where: { status: 'published' },
      select: { slug: true, updatedAt: true, publishedAt: true },
    });
    for (const post of posts) {
      entries.push({
        loc: `${SITE_URL}/blog/${post.slug}`,
        lastmod: (post.updatedAt || post.publishedAt || new Date()).toISOString().split('T')[0],
        changefreq: 'monthly',
        priority: 0.6,
      });
    }

    // CMS Pages
    const pages = await db.cmsPage.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    });
    for (const page of pages) {
      entries.push({
        loc: `${SITE_URL}/page/${page.slug}`,
        lastmod: page.updatedAt.toISOString().split('T')[0],
        changefreq: 'monthly',
        priority: 0.5,
      });
    }

    // Vendors
    const vendors = await db.vendorProfile.findMany({
      where: { status: { in: ['approved', 'verified'] } },
      select: { storeSlug: true, updatedAt: true },
    });
    for (const v of vendors) {
      entries.push({
        loc: `${SITE_URL}/vendor/${v.storeSlug}`,
        lastmod: v.updatedAt.toISOString().split('T')[0],
        changefreq: 'weekly',
        priority: 0.6,
      });
    }
  } catch (error) {
    console.error('Error generating sitemap entries:', error);
  }

  return entries;
}

// Full XML sitemap
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format');

  // Sitemap index format
  if (format === 'index') {
    const indexXml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/api/sitemap</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </sitemap>
</sitemapindex>`;

    return new NextResponse(indexXml, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    });
  }

  // Full sitemap
  const entries = await generateSitemapEntries();

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n';
  xml += '        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n';
  xml += '        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9\n';
  xml += '        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">\n';

  for (const entry of entries) {
    xml += entryToXml(entry);
  }

  xml += '</urlset>';

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
