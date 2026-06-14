'use client';

import { Search, Eye, CheckCircle2, XCircle, Trash2, MessageSquare, MoreHorizontal, Star } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/utils-ecommerce';
import type { ReviewItem } from './types';

interface ProductReviewsProps {
  reviews: ReviewItem[];
  loading: boolean;
  onRefresh: () => void;
}

export default function ProductReviews({ reviews, loading, onRefresh }: ProductReviewsProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [detailReview, setDetailReview] = useState<ReviewItem | null>(null);
  const [respondOpen, setRespondOpen] = useState(false);
  const [respondReview, setRespondReview] = useState<ReviewItem | null>(null);
  const [responseText, setResponseText] = useState('');

  const filtered = reviews.filter(r => {
    const matchSearch = r.productName.toLowerCase().includes(search.toLowerCase()) || r.userName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleApprove = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isApproved: true, status: 'published' }) });
      if (res.ok) { toast.success('Review approved'); onRefresh(); }
    } catch { toast.error('Failed to approve'); }
  };

  const handleHide = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'hidden' }) });
      if (res.ok) { toast.success('Review hidden'); onRefresh(); }
    } catch { toast.error('Failed to hide'); }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: 'DELETE' });
      if (res.ok) { toast.success('Review deleted'); onRefresh(); }
    } catch { toast.error('Failed to delete'); }
  };

  const handleRespond = async () => {
    if (!respondReview || !responseText) return;
    try {
      const res = await fetch(`/api/admin/reviews/${respondReview.id}/respond`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ response: responseText }) });
      if (res.ok) { toast.success('Response submitted'); setRespondOpen(false); onRefresh(); }
    } catch { toast.error('Failed to respond'); }
  };

  const renderStars = (rating: number) => (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`h-3 w-3 ${i < rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
      ))}
    </div>
  );

  if (loading) {
    return <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search reviews..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[130px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="hidden">Hidden</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="w-[80px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground py-8">No reviews found</TableCell>
                  </TableRow>
                ) : (
                  filtered.map((review) => (
                    <TableRow key={review.id}>
                      <TableCell className="max-w-[150px] truncate font-medium">{review.productName}</TableCell>
                      <TableCell className="text-sm">{review.userName}</TableCell>
                      <TableCell>{renderStars(review.rating)}</TableCell>
                      <TableCell className="max-w-[120px] truncate text-sm">{review.title || '-'}</TableCell>
                      <TableCell>
                        <Badge variant={review.status === 'published' ? 'default' : review.status === 'pending' ? 'secondary' : 'outline'} className="text-xs">
                          {review.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setDetailReview(review)}>
                              <Eye className="h-4 w-4 mr-2" /> View Detail
                            </DropdownMenuItem>
                            {review.status === 'pending' && (
                              <DropdownMenuItem onClick={() => handleApprove(review.id)}>
                                <CheckCircle2 className="h-4 w-4 mr-2" /> Approve
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={() => handleHide(review.id)}>
                              <XCircle className="h-4 w-4 mr-2" /> Hide
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => { setRespondReview(review); setRespondOpen(true); }}>
                              <MessageSquare className="h-4 w-4 mr-2" /> Respond
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDelete(review.id)} className="text-red-600">
                              <Trash2 className="h-4 w-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Detail View Dialog */}
      <Dialog open={!!detailReview} onOpenChange={() => setDetailReview(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Review Detail</DialogTitle>
            <DialogDescription>Full review information</DialogDescription>
          </DialogHeader>
          {detailReview && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={detailReview.userAvatar || undefined} />
                  <AvatarFallback>{detailReview.userName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{detailReview.userName}</p>
                  <div className="flex items-center gap-2">
                    {renderStars(detailReview.rating)}
                    <Badge variant="secondary" className="text-xs">{detailReview.rating}/5</Badge>
                  </div>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium">{detailReview.productName}</p>
                {detailReview.title && <p className="font-medium mt-1">{detailReview.title}</p>}
                <p className="text-sm mt-2 whitespace-pre-wrap">{detailReview.comment}</p>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>{detailReview.isVerified ? '✓ Verified Purchase' : 'Unverified'}</span>
                <span>{detailReview.helpfulCount} helpful</span>
                {detailReview.aiSentiment && <Badge variant="outline" className="text-xs">AI: {detailReview.aiSentiment}</Badge>}
              </div>
              {detailReview.response && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-xs font-medium mb-1">Store Response:</p>
                  <p className="text-sm">{detailReview.response}</p>
                </div>
              )}
              <div className="flex gap-2">
                {detailReview.status === 'pending' && (
                  <Button onClick={() => { handleApprove(detailReview.id); setDetailReview(null); }} size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                    <CheckCircle2 className="h-4 w-4 mr-1" /> Approve
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={() => { handleHide(detailReview.id); setDetailReview(null); }}>
                  <XCircle className="h-4 w-4 mr-1" /> Hide
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Respond Dialog */}
      <Dialog open={respondOpen} onOpenChange={setRespondOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Respond to Review</DialogTitle>
            <DialogDescription>Write a response to {respondReview?.userName}&apos;s review</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {respondReview && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  {renderStars(respondReview.rating)}
                  <span className="text-sm font-medium">{respondReview.userName}</span>
                </div>
                <p className="text-sm">{respondReview.comment}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label>Your Response</Label>
              <Textarea value={responseText} onChange={(e) => setResponseText(e.target.value)} placeholder="Write your response..." rows={4} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRespondOpen(false)}>Cancel</Button>
              <Button onClick={handleRespond} className="bg-emerald-600 hover:bg-emerald-700">Submit Response</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
