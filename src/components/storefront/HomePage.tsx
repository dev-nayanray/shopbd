'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import HeroSection from './HeroSection';
import CategorySection from './CategorySection';
import FlashDealsSection from './FlashDealsSection';
import FeaturedProducts from './FeaturedProducts';
import BestSellersSection from './BestSellersSection';
import NewArrivalsSection from './NewArrivalsSection';
import BrandShowcase from './BrandShowcase';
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
