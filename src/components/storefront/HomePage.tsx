'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import BestSellersSection from './BestSellersSection';
import BrandShowcase from './BrandShowcase';
import CategorySection from './CategorySection';
import FeaturedProducts from './FeaturedProducts';
import FlashDealsSection from './FlashDealsSection';
import HeroSection from './HeroSection';
import NewArrivalsSection from './NewArrivalsSection';
import NewsletterSection from './NewsletterSection';

export default function HomePage() {
  const user = useAuthStore((s) => s.user);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const fetchWishlist = useWishlistStore((s) => s.fetchWishlist);

  useEffect(() => {
    if (user?.id) {
      fetchCart(user.id);
      fetchWishlist(user.id);
    }
  }, [user?.id, fetchCart, fetchWishlist]);

  return (
    <>
      <HeroSection />
      <CategorySection />
      <FlashDealsSection />
      <FeaturedProducts />
      <BestSellersSection />
      <NewArrivalsSection />
      <BrandShowcase />
      <NewsletterSection />
    </>
  );
}
