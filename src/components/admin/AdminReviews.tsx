'use client';

import { Star, BarChart3, Shield, TrendingUp } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useUIStore } from '@/stores/ui-store';
import ModerationTab from './reviews/ModerationTab';
import ProductReviews from './reviews/ProductReviews';
import RatingsOverview from './reviews/RatingsOverview';
import ReviewAnalytics from './reviews/ReviewAnalytics';
import type { ReviewItem, ReviewSummary, RatingDistribution, ModerationRule } from './reviews/types';

type ReviewsTab = 'product-reviews' | 'ratings' | 'moderation' | 'analytics';

const MOCK_REVIEWS: ReviewItem[] = [
  { id: '1', productId: '1', productName: 'Wireless Bluetooth Headphones', productImage: null, userId: '1', userName: 'Rahim Ahmed', userAvatar: null, rating: 5, title: 'Excellent quality!', comment: 'Best headphones I have ever used. Sound quality is amazing and the battery life is incredible.', images: [], isVerified: true, isApproved: true, helpfulCount: 12, aiSentiment: 'positive', status: 'published', response: 'Thank you for your kind review!', createdAt: '2025-01-15', updatedAt: '2025-01-15' },
  { id: '2', productId: '1', productName: 'Wireless Bluetooth Headphones', productImage: null, userId: '2', userName: 'Fatima Begum', userAvatar: null, rating: 4, title: 'Great but could improve', comment: 'Good product overall but the ear cups could be softer.', images: [], isVerified: true, isApproved: true, helpfulCount: 5, aiSentiment: 'neutral', status: 'published', response: null, createdAt: '2025-01-20', updatedAt: '2025-01-20' },
  { id: '3', productId: '2', productName: 'Cotton T-Shirt Premium', productImage: null, userId: '3', userName: 'Karim Hossain', userAvatar: null, rating: 3, title: 'Average quality', comment: 'The t-shirt is okay but the color faded after first wash.', images: [], isVerified: false, isApproved: false, helpfulCount: 2, aiSentiment: 'negative', status: 'pending', response: null, createdAt: '2025-02-01', updatedAt: '2025-02-01' },
  { id: '4', productId: '3', productName: 'Smart Watch Pro', productImage: null, userId: '4', userName: 'Nusrat Jahan', userAvatar: null, rating: 5, title: 'Love it!', comment: 'This smart watch has everything I need. Great display and accurate health tracking.', images: [], isVerified: true, isApproved: true, helpfulCount: 8, aiSentiment: 'positive', status: 'published', response: null, createdAt: '2025-02-10', updatedAt: '2025-02-10' },
  { id: '5', productId: '4', productName: 'Organic Face Cream', productImage: null, userId: '5', userName: 'Sabrina Akter', userAvatar: null, rating: 2, title: 'Not worth the price', comment: 'Spam link check http://bad.com - overpriced for what it offers', images: [], isVerified: false, isApproved: false, helpfulCount: 0, aiSentiment: 'negative', status: 'pending', response: null, createdAt: '2025-02-15', updatedAt: '2025-02-15' },
  { id: '6', productId: '5', productName: 'Yoga Mat Premium', productImage: null, userId: '6', userName: 'Tanvir Islam', userAvatar: null, rating: 4, title: 'Good mat', comment: 'Comfortable and non-slip. Perfect for daily yoga practice.', images: [], isVerified: true, isApproved: true, helpfulCount: 3, aiSentiment: 'positive', status: 'published', response: null, createdAt: '2025-02-20', updatedAt: '2025-02-20' },
];

const MOCK_SUMMARY: ReviewSummary = {
  totalReviews: 48,
  averageRating: 4.2,
  responseRate: 68,
  pendingCount: 3,
  distribution: { 5: 22, 4: 14, 3: 7, 2: 3, 1: 2 },
};

const MOCK_RULES: ModerationRule[] = [
  { id: '1', type: 'keyword', value: 'spam', action: 'reject', isActive: true },
  { id: '2', type: 'min_length', value: '10', action: 'flag', isActive: true },
  { id: '3', type: 'max_links', value: '2', action: 'flag', isActive: false },
];

export function AdminReviews() {
  const { adminSection } = useUIStore();
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [summary, setSummary] = useState<ReviewSummary>(MOCK_SUMMARY);

  const getActiveTab = (): ReviewsTab => {
    if (adminSection === 'reviews') return 'product-reviews';
    return 'product-reviews';
  };

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/reviews');
      if (res.ok) {
        const json = await res.json();
        setReviews(json.reviews || MOCK_REVIEWS);
        setSummary(json.summary || MOCK_SUMMARY);
      } else {
        setReviews(MOCK_REVIEWS);
        setSummary(MOCK_SUMMARY);
      }
    } catch {
      setReviews(MOCK_REVIEWS);
      setSummary(MOCK_SUMMARY);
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

  const pendingReviews = reviews.filter(r => r.status === 'pending');

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reviews</h1>
        <p className="text-muted-foreground">Manage product reviews, moderation, and analytics.</p>
      </div>

      <Tabs value={getActiveTab()} onValueChange={() => {}}>
        <TabsList className="flex flex-wrap h-auto gap-1">
          <TabsTrigger value="product-reviews" className="gap-2"><Star className="h-4 w-4" /> Product Reviews</TabsTrigger>
          <TabsTrigger value="ratings" className="gap-2"><BarChart3 className="h-4 w-4" /> Ratings</TabsTrigger>
          <TabsTrigger value="moderation" className="gap-2"><Shield className="h-4 w-4" /> Moderation</TabsTrigger>
          <TabsTrigger value="analytics" className="gap-2"><TrendingUp className="h-4 w-4" /> Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="product-reviews" className="mt-6">
          <ProductReviews reviews={reviews} loading={false} onRefresh={fetchData} />
        </TabsContent>
        <TabsContent value="ratings" className="mt-6">
          <RatingsOverview distribution={summary.distribution} averageRating={summary.averageRating} totalReviews={summary.totalReviews} />
        </TabsContent>
        <TabsContent value="moderation" className="mt-6">
          <ModerationTab pendingReviews={pendingReviews} moderationRules={MOCK_RULES} onRefresh={fetchData} />
        </TabsContent>
        <TabsContent value="analytics" className="mt-6">
          <ReviewAnalytics summary={summary} distribution={summary.distribution} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminReviews;
