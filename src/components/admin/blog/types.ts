export interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  featuredImage: string | null;
  authorId: string;
  authorName: string;
  categoryId: string | null;
  categoryName: string | null;
  tags: string[];
  status: 'draft' | 'published' | 'archived';
  metaTitle: string | null;
  metaDescription: string | null;
  viewCount: number;
  commentCount: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlogCategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  postCount: number;
  parentId: string | null;
}

export interface BlogTagItem {
  id: string;
  name: string;
  slug: string;
  postCount: number;
}

export interface BlogAuthorItem {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  bio: string | null;
  postCount: number;
}

export interface BlogCommentItem {
  id: string;
  postId: string;
  postTitle: string;
  name: string;
  email: string;
  content: string;
  isApproved: boolean;
  createdAt: string;
}

export type BlogTab = 'overview' | 'posts' | 'categories' | 'tags' | 'authors' | 'seo';
