'use client';

import { FileText, Eye, Edit3, MessageCircle } from 'lucide-react';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { BlogPostItem, BlogCommentItem } from './types';

interface BlogOverviewProps {
  posts: BlogPostItem[];
  comments: BlogCommentItem[];
  loading: boolean;
}

export default function BlogOverview({ posts, comments, loading }: BlogOverviewProps) {
  const published = posts.filter(p => p.status === 'published').length;
  const drafts = posts.filter(p => p.status === 'draft').length;
  const pendingComments = comments.filter(c => !c.isApproved).length;

  const recentPosts = posts.slice(0, 5);
  const pendingCommentList = comments.filter(c => !c.isApproved).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Total Posts</p>
              <FileText className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold">{posts.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Published</p>
              <Eye className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-emerald-600">{published}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Drafts</p>
              <Edit3 className="h-4 w-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-amber-600">{drafts}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Pending Comments</p>
              <MessageCircle className="h-4 w-4 text-rose-600" />
            </div>
            <p className="text-2xl font-bold text-rose-600">{pendingComments}</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Posts & Comment Moderation Queue */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Posts</CardTitle>
          </CardHeader>
          <CardContent>
            {recentPosts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No posts yet</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {recentPosts.map((post) => (
                  <div key={post.id} className="flex items-start justify-between gap-2 p-2 rounded-lg border">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{post.title}</p>
                      <p className="text-xs text-muted-foreground">{post.authorName} · {post.categoryName || 'Uncategorized'}</p>
                    </div>
                    <Badge variant={post.status === 'published' ? 'default' : 'secondary'} className="shrink-0 text-xs">
                      {post.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Comment Moderation Queue</CardTitle>
            <CardDescription>Comments awaiting approval</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingCommentList.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No pending comments</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {pendingCommentList.map((comment) => (
                  <div key={comment.id} className="p-2 rounded-lg border">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{comment.name}</p>
                        <p className="text-xs text-muted-foreground">on {comment.postTitle}</p>
                      </div>
                      <Badge variant="outline" className="text-xs shrink-0">Pending</Badge>
                    </div>
                    <p className="text-xs mt-1 text-muted-foreground line-clamp-2">{comment.content}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
