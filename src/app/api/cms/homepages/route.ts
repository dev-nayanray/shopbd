import { NextResponse } from 'next/server';
import { HOMEPAGE_TEMPLATES } from '@/types';

export async function GET() {
  return NextResponse.json({
    templates: HOMEPAGE_TEMPLATES,
    testimonials: [
      { id: '1', name: 'Rahim Uddin', avatar: '👤', role: 'Verified Buyer', company: 'Dhaka', rating: 5, comment: 'Amazing quality products and super fast delivery. Best online shopping experience in Bangladesh!' },
      { id: '2', name: 'Fatima Khan', avatar: '👤', role: 'Regular Customer', company: 'Chittagong', rating: 5, comment: 'I have been shopping here for 2 years. The customer service is exceptional and products are always genuine.' },
      { id: '3', name: 'Arif Hossain', avatar: '👤', role: 'Business Buyer', company: 'Sylhet', rating: 4, comment: 'Great wholesale prices and reliable delivery. My go-to platform for business supplies.' },
      { id: '4', name: 'Nusrat Jahan', avatar: '👤', role: 'Fashion Enthusiast', company: 'Rajshahi', rating: 5, comment: 'The fashion collection is incredible. Always up-to-date with the latest trends and styles.' },
      { id: '5', name: 'Kamal Ahmed', avatar: '👤', role: 'Tech Reviewer', company: 'Dhaka', rating: 5, comment: 'Best electronics store with authentic products. Warranty support is excellent.' },
      { id: '6', name: 'Sharmin Akter', avatar: '👤', role: 'Home Decor', company: 'Khulna', rating: 4, comment: 'Beautiful furniture collection with great prices. Delivery and installation were smooth.' },
    ],
    promoBanners: [
      { id: '1', title: 'Summer Collection 2025', subtitle: 'Up to 50% off on selected items', cta: 'Shop Now', gradient: 'from-amber-500 to-orange-600' },
      { id: '2', title: 'Tech Week Sale', subtitle: 'Gadgets & electronics at best prices', cta: 'Explore', gradient: 'from-cyan-600 to-blue-700' },
      { id: '3', title: 'Home Makeover', subtitle: 'Transform your space with 30% off', cta: 'Discover', gradient: 'from-emerald-600 to-teal-700' },
      { id: '4', title: 'Flash Friday', subtitle: 'Every Friday new deals drop at 12PM', cta: 'Set Reminder', gradient: 'from-rose-500 to-pink-600' },
    ],
    stats: {
      totalProducts: 500,
      totalVendors: 100,
      totalCustomers: 5000,
      totalOrders: 10000,
    },
  });
}
