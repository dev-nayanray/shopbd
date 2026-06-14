export interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  comparePrice: number | null;
  costPrice: number | null;
  mainImage: string | null;
  images: string;
  stock: number;
  lowStockThreshold: number;
  manageStock: boolean;
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  shortDesc: string | null;
  description: string;
  tags: string;
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  type: string;
  category: { id: string; name: string; slug: string } | null;
  brand: { id: string; name: string; slug: string } | null;
  _count: { reviews: number; orderItems: number };
  createdAt: string;
  updatedAt: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  parentId: string | null;
  parent: { id: string; name: string } | null;
  isActive: boolean;
  sortOrder: number;
  productCount: number;
  children?: CategoryItem[];
}

export interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  description: string | null;
  website: string | null;
  isActive: boolean;
  productCount: number;
  createdAt: string;
}

export type SortField = 'name' | 'price' | 'stock' | 'createdAt' | 'sku';
export type SortDirection = 'asc' | 'desc';
