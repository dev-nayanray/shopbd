'use client';

import { BookOpen, FileText, FolderOpen, Tag, Users, Search } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import AuthorsTab from './blog/AuthorsTab';
import BlogOverview from './blog/BlogOverview';
import CategoriesTab from './blog/CategoriesTab';
import PostsTab from './blog/PostsTab';
import SeoTab from './blog/SeoTab';
import TagsTab from './blog/TagsTab';
import type { BlogPostItem, BlogCategoryItem, BlogTagItem, BlogAuthorItem, BlogCommentItem } from './blog/types';

type BlogTab = 'overview' | 'posts' | 'categories' | 'tags' | 'authors' | 'seo';

// Mock data generators
const MOCK_POSTS: BlogPostItem[] = [
  { id: '1', title: 'Getting Started with ShopBD', slug: 'getting-started', content: 'Welcome to ShopBD CommerceOS...', excerpt: 'A comprehensive guide', featuredImage: null, authorId: '1', authorName: 'Admin', categoryId: '1', categoryName: 'Tutorials', tags: ['tutorial', 'getting-started'], status: 'published', metaTitle: 'Getting Started with ShopBD', metaDescription: 'Learn how to set up your store', viewCount: 245, commentCount: 5, publishedAt: '2025-01-15', createdAt: '2025-01-15', updatedAt: '2025-01-15' },
  { id: '2', title: '10 Best Products for 2025', slug: 'best-products-2025', content: 'Discover the top trending products...', excerpt: 'Trending products this year', featuredImage: null, authorId: '1', authorName: 'Admin', categoryId: '2', categoryName: 'Reviews', tags: ['products', 'trending'], status: 'published', metaTitle: null, metaDescription: null, viewCount: 180, commentCount: 3, publishedAt: '2025-02-01', createdAt: '2025-02-01', updatedAt: '2025-02-01' },
  { id: '3', title: 'E-Commerce SEO Guide', slug: 'ecommerce-seo-guide', content: 'SEO tips for your online store...', excerpt: 'Improve your search rankings', featuredImage: null, authorId: '2', authorName: 'Editor', categoryId: '1', categoryName: 'Tutorials', tags: ['seo', 'marketing'], status: 'draft', metaTitle: 'E-Commerce SEO Guide', metaDescription: 'Learn SEO for e-commerce', viewCount: 0, commentCount: 0, publishedAt: null, createdAt: '2025-03-01', updatedAt: '2025-03-01' },
  { id: '4', title: 'Vendor Success Stories', slug: 'vendor-success-stories', content: 'How vendors are growing with ShopBD...', excerpt: 'Real vendor experiences', featuredImage: null, authorId: '1', authorName: 'Admin', categoryId: '3', categoryName: 'News', tags: ['vendor', 'success'], status: 'published', metaTitle: 'Vendor Success', metaDescription: null, viewCount: 120, commentCount: 2, publishedAt: '2025-02-20', createdAt: '2025-02-20', updatedAt: '2025-02-20' },
];

const MOCK_CATEGORIES: BlogCategoryItem[] = [
  { id: '1', name: 'Tutorials', slug: 'tutorials', description: 'Step-by-step guides', postCount: 2, parentId: null },
  { id: '2', name: 'Reviews', slug: 'reviews', description: 'Product reviews', postCount: 1, parentId: null },
  { id: '3', name: 'News', slug: 'news', description: 'Latest updates', postCount: 1, parentId: null },
];

const MOCK_TAGS: BlogTagItem[] = [
  { id: '1', name: 'tutorial', slug: 'tutorial', postCount: 2 },
  { id: '2', name: 'getting-started', slug: 'getting-started', postCount: 1 },
  { id: '3', name: 'products', slug: 'products', postCount: 1 },
  { id: '4', name: 'trending', slug: 'trending', postCount: 1 },
  { id: '5', name: 'seo', slug: 'seo', postCount: 1 },
  { id: '6', name: 'marketing', slug: 'marketing', postCount: 1 },
  { id: '7', name: 'vendor', slug: 'vendor', postCount: 1 },
  { id: '8', name: 'success', slug: 'success', postCount: 1 },
];

const MOCK_AUTHORS: BlogAuthorItem[] = [
  { id: '1', name: 'Admin', email: 'admin@shopbd.com', avatar: null, bio: 'ShopBD Administrator', postCount: 3 },
  { id: '2', name: 'Editor', email: 'editor@shopbd.com', avatar: null, bio: 'Content Editor', postCount: 1 },
];

const MOCK_COMMENTS: BlogCommentItem[] = [
  { id: '1', postId: '1', postTitle: 'Getting Started with ShopBD', name: 'John', email: 'john@example.com', content: 'Great guide!', isApproved: true, createdAt: '2025-01-16' },
  { id: '2', postId: '1', postTitle: 'Getting Started with ShopBD', name: 'Sarah', email: 'sarah@example.com', content: 'Very helpful, thanks!', isApproved: false, createdAt: '2025-01-17' },
  { id: '3', postId: '2', postTitle: '10 Best Products for 2025', name: 'Mike', email: 'mike@example.com', content: 'Nice list!', isApproved: false, createdAt: '2025-02-02' },
];

export function AdminBlog() {
  const { adminSection } = useUIStore();
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [categories, setCategories] = useState<BlogCategoryItem[]>([]);
  const [tags, setTags] = useState<BlogTagItem[]>([]);
  const [authors, setAuthors] = useState<BlogAuthorItem[]>([]);
  const [comments, setComments] = useState<BlogCommentItem[]>([]);

  const getActiveTab = (): BlogTab => {
    if (adminSection === 'blog') return 'overview';
    return 'overview';
  };

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/blog/overview');
      if (res.ok) {
        const json = await res.json();
        setPosts(json.posts || MOCK_POSTS);
        setCategories(json.categories || MOCK_CATEGORIES);
        setTags(json.tags || MOCK_TAGS);
        setAuthors(json.authors || MOCK_AUTHORS);
        setComments(json.comments || MOCK_COMMENTS);
      } else {
        setPosts(MOCK_POSTS);
        setCategories(MOCK_CATEGORIES);
        setTags(MOCK_TAGS);
        setAuthors(MOCK_AUTHORS);
        setComments(MOCK_COMMENTS);
      }
    } catch {
      setPosts(MOCK_POSTS);
      setCategories(MOCK_CATEGORIES);
      setTags(MOCK_TAGS);
      setAuthors(MOCK_AUTHORS);
      setComments(MOCK_COMMENTS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) {
    return (
      <div className="p-4 lg:p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[80px]" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Blog</h1>
        <p className="text-muted-foreground">Manage blog posts, categories, and content.</p>
      </div>

      <Tabs value={getActiveTab()} onValueChange={() => {}}>
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="overview" className="gap-2"><BookOpen className="h-4 w-4" /> Overview</TabsTrigger>
          <TabsTrigger value="posts" className="gap-2"><FileText className="h-4 w-4" /> Posts</TabsTrigger>
          <TabsTrigger value="categories" className="gap-2"><FolderOpen className="h-4 w-4" /> Categories</TabsTrigger>
          <TabsTrigger value="tags" className="gap-2"><Tag className="h-4 w-4" /> Tags</TabsTrigger>
          <TabsTrigger value="authors" className="gap-2"><Users className="h-4 w-4" /> Authors</TabsTrigger>
          <TabsTrigger value="seo" className="gap-2"><Search className="h-4 w-4" /> SEO</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <BlogOverview posts={posts} comments={comments} loading={false} />
        </TabsContent>
        <TabsContent value="posts" className="mt-6">
          <PostsTab posts={posts} categories={categories} loading={false} onRefresh={fetchData} />
        </TabsContent>
        <TabsContent value="categories" className="mt-6">
          <CategoriesTab categories={categories} loading={false} onRefresh={fetchData} />
        </TabsContent>
        <TabsContent value="tags" className="mt-6">
          <TagsTab tags={tags} loading={false} onRefresh={fetchData} />
        </TabsContent>
        <TabsContent value="authors" className="mt-6">
          <AuthorsTab authors={authors} loading={false} onRefresh={fetchData} />
        </TabsContent>
        <TabsContent value="seo" className="mt-6">
          <SeoTab posts={posts} loading={false} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminBlog;
