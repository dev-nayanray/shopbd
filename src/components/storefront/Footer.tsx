'use client';

import { ShoppingBag, Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useUIStore } from '@/stores/ui-store';

const quickLinks = [
  { label: 'Home', view: 'home' as const },
  { label: 'Shop', view: 'shop' as const },
  { label: 'Flash Deals', view: 'shop' as const, data: { filter: 'deals' } },
  { label: 'New Arrivals', view: 'shop' as const, data: { filter: 'new' } },
  { label: 'Best Sellers', view: 'shop' as const, data: { filter: 'bestseller' } },
  { label: 'Blog', view: 'blog' as const },
];

const customerService = [
  'Contact Us',
  'Shipping Policy',
  'Returns & Refunds',
  'FAQ',
  'Track Order',
  'Size Guide',
];

const paymentMethods = [
  { name: 'bKash', color: 'bg-red-500' },
  { name: 'Nagad', color: 'bg-orange-500' },
  { name: 'Rocket', color: 'bg-purple-500' },
  { name: 'Visa', color: 'bg-blue-600' },
  { name: 'Mastercard', color: 'bg-gray-800' },
];

export default function Footer() {
  const navigate = useUIStore((s) => s.navigate);

  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-gray-300 mt-auto">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-amber-600 rounded-lg p-1.5">
                <ShoppingBag className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">ShopBD</span>
            </div>
            <p className="text-sm text-gray-400 mb-4 leading-relaxed">
              Bangladesh&apos;s leading online shopping destination. We bring you the best products at unbeatable prices with reliable delivery across the country.
            </p>
            <div className="flex items-center gap-3">
              {[
                { icon: Facebook, label: 'Facebook' },
                { icon: Twitter, label: 'Twitter' },
                { icon: Instagram, label: 'Instagram' },
                { icon: Youtube, label: 'YouTube' },
              ].map((social) => (
                <button
                  key={social.label}
                  className="h-9 w-9 rounded-full bg-gray-800 hover:bg-amber-600 flex items-center justify-center transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <button
                    className="text-sm text-gray-400 hover:text-amber-400 transition-colors"
                    onClick={() => navigate(link.view, link.data)}
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-white font-semibold mb-4">Customer Service</h3>
            <ul className="space-y-2">
              {customerService.map((item) => (
                <li key={item}>
                  <button className="text-sm text-gray-400 hover:text-amber-400 transition-colors">
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-amber-500" />
                <span className="text-sm text-gray-400">
                  123 Gulshan Avenue, Dhaka 1212, Bangladesh
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-amber-500" />
                <span className="text-sm text-gray-400">+880 1712-345678</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-amber-500" />
                <span className="text-sm text-gray-400">support@shopbd.com</span>
              </li>
            </ul>

            {/* Payment Methods */}
            <div className="mt-6">
              <h4 className="text-white text-sm font-medium mb-3">We Accept</h4>
              <div className="flex flex-wrap gap-2">
                {paymentMethods.map((method) => (
                  <div
                    key={method.name}
                    className={`${method.color} px-2 py-1 rounded text-xs text-white font-medium`}
                  >
                    {method.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <Separator className="bg-gray-800" />
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} ShopBD. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <button className="hover:text-amber-400 transition-colors">Privacy Policy</button>
            <button className="hover:text-amber-400 transition-colors">Terms of Service</button>
            <button className="hover:text-amber-400 transition-colors">Cookie Policy</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
