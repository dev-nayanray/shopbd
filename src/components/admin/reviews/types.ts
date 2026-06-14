export interface ReviewItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string | null;
  userId: string;
  userName: string;
  userAvatar: string | null;
  rating: number;
  title: string | null;
  comment: string;
  images: string[];
  isVerified: boolean;
  isApproved: boolean;
  helpfulCount: number;
  aiSentiment: string | null;
  status: 'published' | 'hidden' | 'pending';
  response: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RatingDistribution {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

export interface ReviewSummary {
  totalReviews: number;
  averageRating: number;
  responseRate: number;
  pendingCount: number;
  distribution: RatingDistribution;
}

export interface ModerationRule {
  id: string;
  type: 'keyword' | 'min_length' | 'max_links';
  value: string;
  action: 'flag' | 'reject';
  isActive: boolean;
}

export type ReviewsTab = 'product-reviews' | 'ratings' | 'moderation' | 'analytics';
