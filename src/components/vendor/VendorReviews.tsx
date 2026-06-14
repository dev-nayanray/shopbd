'use client';

import {
  Star,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  ThumbsUp,
  Filter,
} from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDate, timeAgo } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';

interface VendorReviewData {
  id: string;
  vendorId: string;
  userId: string;
  orderId: string | null;
  rating: number;
  comment: string | null;
  isApproved: boolean;
  createdAt: string;
  user: { id: string; name: string | null; avatar: string | null };
}

export function VendorReviews() {
  const [reviews, setReviews] = useState<VendorReviewData[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<VendorReviewData | null>(null);
  const [replyText, setReplyText] = useState('');
  const limit = 10;
  const { user } = useAuthStore();
  const vendorId = user?.vendorProfile?.id;

  const fetchReviews = useCallback(async () => {
    if (!vendorId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      const res = await fetch(`/api/vendors/${vendorId}/reviews?${params}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data.data);
        setTotalPages(data.pagination.totalPages);
        setTotal(data.pagination.total);
      }
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  }, [vendorId, page]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // Calculate rating summary
  const ratingSummary = reviews.reduce((acc, review) => {
    acc[review.rating] = (acc[review.rating] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  const fiveStarCount = ratingSummary[5] || 0;
  const fourStarCount = ratingSummary[4] || 0;
  const threeStarCount = ratingSummary[3] || 0;
  const twoStarCount = ratingSummary[2] || 0;
  const oneStarCount = ratingSummary[1] || 0;

  const handleReply = () => {
    // In a real app, this would submit a reply to the review
    toast.success('Reply submitted successfully');
    setReplyDialogOpen(false);
    setReplyText('');
    setSelectedReview(null);
  };

  const renderStars = (rating: number, size: string = 'size-4') => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`${size} ${
          i < rating
            ? 'fill-amber-400 text-amber-400'
            : 'text-gray-300 dark:text-gray-600'
        }`}
      />
    ));
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reviews</h1>
        <p className="text-muted-foreground">
          View and respond to customer reviews for your store.
        </p>
      </div>

      {/* Rating Summary */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Overall Rating */}
        <Card className="border-amber-200 dark:border-amber-800">
          <CardContent className="p-6 text-center">
            <div className="mb-2">
              <span className="text-5xl font-bold text-amber-600">{averageRating}</span>
              <span className="text-lg text-muted-foreground">/5</span>
            </div>
            <div className="flex items-center justify-center gap-0.5 mb-2">
              {renderStars(Math.round(parseFloat(averageRating)), 'size-5')}
            </div>
            <p className="text-sm text-muted-foreground">
              Based on {total} review{total !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>

        {/* Rating Distribution */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Rating Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { stars: 5, count: fiveStarCount, color: 'bg-emerald-500' },
              { stars: 4, count: fourStarCount, color: 'bg-emerald-400' },
              { stars: 3, count: threeStarCount, color: 'bg-amber-400' },
              { stars: 2, count: twoStarCount, color: 'bg-orange-400' },
              { stars: 1, count: oneStarCount, color: 'bg-red-400' },
            ].map((item) => (
              <div key={item.stars} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-16">
                  <span className="text-sm font-medium">{item.stars}</span>
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                </div>
                <Progress
                  value={total > 0 ? (item.count / total) * 100 : 0}
                  className="flex-1 h-2.5"
                />
                <span className="text-sm text-muted-foreground w-12 text-right">{item.count}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Reviews List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Reviews</CardTitle>
          <CardDescription>Customer feedback for your store and products</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-start gap-4">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-amber-50 dark:bg-amber-950/30">
                <Star className="size-8 text-amber-600" />
              </div>
              <h3 className="mb-1 text-lg font-semibold">No reviews yet</h3>
              <p className="text-sm text-muted-foreground">
                Customer reviews will appear here when they rate your store
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y">
                {reviews.map((review) => (
                  <div key={review.id} className="p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-start gap-4">
                      <Avatar className="size-10">
                        <AvatarImage src={review.user?.avatar || undefined} alt={review.user?.name || ''} />
                        <AvatarFallback className="bg-amber-100 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400">
                          {review.user?.name?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{review.user?.name || 'Anonymous'}</span>
                          <div className="flex items-center gap-0.5">
                            {renderStars(review.rating, 'size-3')}
                          </div>
                          <Badge
                            variant="secondary"
                            className={`text-[10px] ${review.isApproved ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400'}`}
                          >
                            {review.isApproved ? 'Approved' : 'Pending'}
                          </Badge>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-muted-foreground mb-2">{review.comment}</p>
                        )}
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-muted-foreground">{timeAgo(review.createdAt)}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs text-amber-600 hover:text-amber-700"
                            onClick={() => {
                              setSelectedReview(review);
                              setReplyDialogOpen(true);
                            }}
                          >
                            <MessageSquare className="mr-1 size-3" />
                            Reply
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between border-t p-4">
                <p className="text-sm text-muted-foreground">
                  Page {page} of {totalPages} ({total} reviews)
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                  >
                    <ChevronLeft className="size-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                  >
                    Next
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Reply Dialog */}
      <Dialog open={replyDialogOpen} onOpenChange={setReplyDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reply to Review</DialogTitle>
            <DialogDescription>
              Respond to {selectedReview?.user?.name || 'customer'}&apos;s review
            </DialogDescription>
          </DialogHeader>
          {selectedReview && (
            <div className="space-y-4">
              {/* Original Review */}
              <div className="p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm">{selectedReview.user?.name || 'Anonymous'}</span>
                  <div className="flex items-center gap-0.5">
                    {renderStars(selectedReview.rating, 'size-3')}
                  </div>
                </div>
                {selectedReview.comment && (
                  <p className="text-sm text-muted-foreground">{selectedReview.comment}</p>
                )}
              </div>

              {/* Reply Input */}
              <div className="space-y-2">
                <Label htmlFor="reply">Your Reply</Label>
                <Textarea
                  id="reply"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a professional response..."
                  rows={4}
                />
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setReplyDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                  onClick={handleReply}
                  disabled={!replyText.trim()}
                >
                  Submit Reply
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default VendorReviews;
