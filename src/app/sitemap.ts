import { MetadataRoute } from 'next';
import { db } from '@/lib/db';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://shopbd.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // Static pages
  entries.push(
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/shop`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    }
  );

  try {
    // Products
    const products = await db.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true, createdAt: true },
    });

    for (const product of products) {
      entries.push({
        url: `${SITE_URL}/product/${product.slug}`,
        lastModified: product.updatedAt || product.createdAt,
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }

    // Categories
    const categories = await db.category.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true, createdAt: true },
    });

    for (const category of categories) {
      entries.push({
        url: `${SITE_URL}/shop?category=${category.slug}`,
        lastModified: category.updatedAt || category.createdAt,
        changeFrequency: 'weekly',
        priority: 0.7,
      });
    }

    // Brands
    const brands = await db.brand.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true, createdAt: true },
    });

    for (const brand of brands) {
      entries.push({
        url: `${SITE_URL}/shop?brand=${brand.slug}`,
        lastModified: brand.updatedAt || brand.createdAt,
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }

    // Blog posts
    const blogPosts = await db.blogPost.findMany({
      where: { status: 'published' },
      select: { slug: true, updatedAt: true, publishedAt: true, createdAt: true },
    });

    for (const post of blogPosts) {
      entries.push({
        url: `${SITE_URL}/blog/${post.slug}`,
        lastModified: post.updatedAt || post.publishedAt || post.createdAt,
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }

    // CMS pages
    const cmsPages = await db.cmsPage.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true, createdAt: true },
    });

    for (const page of cmsPages) {
      entries.push({
        url: `${SITE_URL}/page/${page.slug}`,
        lastModified: page.updatedAt || page.createdAt,
        changeFrequency: 'monthly',
        priority: 0.5,
      });
    }

    // Vendor stores
    const vendors = await db.vendorProfile.findMany({
      where: { status: { in: ['approved', 'verified'] } },
      select: { storeSlug: true, updatedAt: true, createdAt: true },
    });

    for (const vendor of vendors) {
      entries.push({
        url: `${SITE_URL}/vendor/${vendor.storeSlug}`,
        lastModified: vendor.updatedAt || vendor.createdAt,
        changeFrequency: 'weekly',
        priority: 0.6,
      });
    }
  } catch (error) {
    console.error('Error generating sitemap:', error);
  }

  return entries;
}
