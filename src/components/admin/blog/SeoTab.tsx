'use client';

import { Search, Globe, Share2 } from 'lucide-react';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import type { BlogPostItem } from './types';

interface SeoTabProps {
  posts: BlogPostItem[];
  loading: boolean;
}

export default function SeoTab({ posts, loading }: SeoTabProps) {
  const postsWithSeo = posts.filter(p => p.status === 'published');
  const missingMeta = postsWithSeo.filter(p => !p.metaTitle || !p.metaDescription);
  const goodSeo = postsWithSeo.filter(p => p.metaTitle && p.metaDescription);

  return (
    <div className="space-y-6">
      {/* SEO Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Published Posts</p>
            <p className="text-2xl font-bold">{postsWithSeo.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Good SEO</p>
            <p className="text-2xl font-bold text-emerald-600">{goodSeo.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Missing Meta</p>
            <p className="text-2xl font-bold text-amber-600">{missingMeta.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* SEO Per Post */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">SEO Status per Post</CardTitle>
          <CardDescription>Meta title and description status for published posts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {postsWithSeo.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No published posts</p>
            ) : (
              postsWithSeo.map((post) => (
                <div key={post.id} className="p-3 rounded-lg border">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{post.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">Meta Title: {post.metaTitle || <span className="text-red-500">Missing</span>}</p>
                      <p className="text-xs text-muted-foreground">Meta Desc: {post.metaDescription || <span className="text-red-500">Missing</span>}</p>
                    </div>
                    <Badge variant={post.metaTitle && post.metaDescription ? 'default' : 'destructive'} className="shrink-0 text-xs">
                      {post.metaTitle && post.metaDescription ? 'Good' : 'Needs Fix'}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Sitemap Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="h-4 w-4" /> Sitemap Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Sitemap URL</Label>
              <Input value="/sitemap.xml" readOnly className="bg-muted" />
            </div>
            <div className="space-y-2">
              <Label>Robots.txt URL</Label>
              <Input value="/robots.txt" readOnly className="bg-muted" />
            </div>
          </div>
          <Separator />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Search className="h-4 w-4" />
            Sitemap is auto-generated from published posts and pages
          </div>
        </CardContent>
      </Card>

      {/* Social Media Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Share2 className="h-4 w-4" /> Social Media Preview
          </CardTitle>
          <CardDescription>How posts appear when shared on social platforms</CardDescription>
        </CardHeader>
        <CardContent>
          {postsWithSeo.length > 0 ? (
            <div className="border rounded-lg p-4 max-w-md">
              <div className="bg-muted h-32 rounded-md mb-3 flex items-center justify-center text-muted-foreground text-sm">
                {postsWithSeo[0].featuredImage ? 'Featured Image' : 'No image'}
              </div>
              <p className="text-xs text-muted-foreground uppercase">yourstore.com</p>
              <p className="font-medium text-sm">{postsWithSeo[0].metaTitle || postsWithSeo[0].title}</p>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{postsWithSeo[0].metaDescription || postsWithSeo[0].excerpt || 'No description'}</p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No published posts to preview</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
