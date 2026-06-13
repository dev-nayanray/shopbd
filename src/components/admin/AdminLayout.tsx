'use client';

import React, { useState } from 'react';
import { useTheme } from 'next-themes';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  Tag,
  FileText,
  Star,
  Headphones,
  Settings,
  ChevronDown,
  ChevronRight,
  Search,
  Bell,
  Moon,
  Sun,
  LogOut,
  User,
  Store,
  Menu,
  X,
  Warehouse,
  CreditCard,
  Truck,
  Layout,
  Sparkles,
  Shield,
  Gift,
  Zap,
  UserCheck,
  ClipboardList,
  RefreshCw,
  AlertTriangle,
  Receipt,
  Globe,
  MessageCircle,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  SidebarRail,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { AdminDashboard } from './AdminDashboard';
import { AdminProducts } from './AdminProducts';
import { AdminOrders } from './AdminOrders';
import { AdminCustomers } from './AdminCustomers';
import { AdminAnalytics } from './AdminAnalytics';
import { AdminSettings } from './AdminSettings';
import { AdminVendors } from './AdminVendors';
import { AdminVendorApprovals } from './AdminVendorApprovals';
import { AdminInventory } from './AdminInventory';
import { AdminInventoryLogs } from './AdminInventoryLogs';
import { AdminStockAdjustments } from './AdminStockAdjustments';
import { AdminPurchaseOrders } from './AdminPurchaseOrders';
import { AdminPayments } from './AdminPayments';
import { AdminPaymentRefunds } from './AdminPaymentRefunds';
import { AdminShipping } from './AdminShipping';
import { AdminCms } from './AdminCms';
import { AdminMarketing } from './AdminMarketing';
import { AdminAiTools } from './AdminAiTools';
import { AdminSupport } from './AdminSupport';
import { AdminSecurity } from './AdminSecurity';

interface NavItem {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  children?: { id: AdminSection; label: string }[];
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  {
    id: 'products',
    label: 'Products',
    icon: Package,
    children: [
      { id: 'products-all', label: 'All Products' },
      { id: 'products-add', label: 'Add Product' },
      { id: 'products-categories', label: 'Categories' },
      { id: 'products-brands', label: 'Brands' },
    ],
  },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  {
    id: 'vendors',
    label: 'Vendors',
    icon: Store,
    children: [
      { id: 'vendors-all', label: 'All Vendors' },
      { id: 'vendors-approvals', label: 'Approvals' },
      { id: 'vendors-commissions', label: 'Commissions' },
    ],
  },
  {
    id: 'inventory',
    label: 'Inventory',
    icon: Warehouse,
    children: [
      { id: 'inventory-warehouses', label: 'Warehouses' },
      { id: 'inventory-logs', label: 'Stock Logs' },
      { id: 'inventory-adjustments', label: 'Adjustments' },
      { id: 'inventory-purchase-orders', label: 'Purchase Orders' },
      { id: 'inventory-alerts', label: 'Alerts' },
    ],
  },
  {
    id: 'marketing',
    label: 'Marketing',
    icon: Tag,
    children: [
      { id: 'marketing-coupons', label: 'Coupons' },
      { id: 'marketing-flash-deals', label: 'Flash Deals' },
      { id: 'marketing-gift-cards', label: 'Gift Cards' },
      { id: 'marketing-referrals', label: 'Referrals' },
      { id: 'marketing-loyalty', label: 'Loyalty' },
      { id: 'marketing-affiliates', label: 'Affiliates' },
      { id: 'marketing-email-campaigns', label: 'Email Campaigns' },
      { id: 'marketing-push', label: 'Push Notifications' },
    ],
  },
  {
    id: 'payments',
    label: 'Payments',
    icon: CreditCard,
    children: [
      { id: 'payments-transactions', label: 'Transactions' },
      { id: 'payments-refunds', label: 'Refunds' },
      { id: 'payments-webhooks', label: 'Webhooks' },
    ],
  },
  {
    id: 'shipping',
    label: 'Shipping',
    icon: Truck,
    children: [
      { id: 'shipping-shipments', label: 'Shipments' },
      { id: 'shipping-tracking', label: 'Tracking' },
    ],
  },
  {
    id: 'cms',
    label: 'CMS',
    icon: Layout,
    children: [
      { id: 'cms-pages', label: 'Pages' },
      { id: 'cms-banners', label: 'Banners' },
      { id: 'cms-sliders', label: 'Sliders' },
      { id: 'cms-menus', label: 'Menus' },
      { id: 'cms-blocks', label: 'Blocks' },
    ],
  },
  {
    id: 'ai',
    label: 'AI Tools',
    icon: Sparkles,
    children: [
      { id: 'ai-description', label: 'Description Generator' },
      { id: 'ai-seo', label: 'SEO Meta' },
      { id: 'ai-tags', label: 'Tags Generator' },
      { id: 'ai-analysis', label: 'Review Analysis' },
      { id: 'ai-forecast', label: 'Sales Forecast' },
    ],
  },
  {
    id: 'support',
    label: 'Support',
    icon: Headphones,
    children: [
      { id: 'support-tickets', label: 'Tickets' },
      { id: 'support-faq', label: 'FAQ' },
      { id: 'support-knowledge-base', label: 'Knowledge Base' },
      { id: 'support-chat', label: 'Live Chat' },
    ],
  },
  {
    id: 'security',
    label: 'Security',
    icon: Shield,
    children: [
      { id: 'security-audit', label: 'Audit Logs' },
      { id: 'security-events', label: 'Security Events' },
      { id: 'security-login-monitor', label: 'Login Monitor' },
    ],
  },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'blog', label: 'Blog', icon: FileText },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function SidebarNav() {
  const { adminSection, setAdminSection } = useUIStore();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const toggleMenu = (id: string) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isActive = (id: AdminSection) => {
    if (id === adminSection) return true;
    // Check if any child of this parent is active
    const navItem = navItems.find((item) => item.id === id);
    if (navItem?.children) {
      return navItem.children.some((child) => child.id === adminSection);
    }
    // Check if this section is a child of a parent
    return false;
  };

  return (
    <SidebarMenu>
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.id);

        if (item.children) {
          return (
            <Collapsible
              key={item.id}
              open={openMenus[item.id] || active}
              onOpenChange={() => toggleMenu(item.id)}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    isActive={active}
                    tooltip={item.label}
                    className="cursor-pointer"
                  >
                    <Icon className="size-4" />
                    <span>{item.label}</span>
                    <ChevronRight className="ml-auto size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.children.map((child) => (
                      <SidebarMenuSubItem key={child.id}>
                        <SidebarMenuSubButton
                          isActive={adminSection === child.id}
                          onClick={() => setAdminSection(child.id)}
                          className="cursor-pointer"
                        >
                          <span>{child.label}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          );
        }

        return (
          <SidebarMenuItem key={item.id}>
            <SidebarMenuButton
              isActive={active}
              tooltip={item.label}
              onClick={() => setAdminSection(item.id)}
              className="cursor-pointer"
            >
              <Icon className="size-4" />
              <span>{item.label}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        );
      })}
    </SidebarMenu>
  );
}

function TopBar() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuthStore();
  const [searchValue, setSearchValue] = useState('');

  return (
    <header className="flex h-14 items-center gap-3 border-b bg-background px-4 lg:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />

      {/* Search */}
      <div className="relative hidden max-w-sm flex-1 md:flex">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input
          placeholder="Search anything..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="pl-9 h-9"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative size-9">
              <Bell className="size-4" />
              <Badge className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full p-0 text-[10px] bg-red-500 text-white">
                3
              </Badge>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="flex flex-col items-start gap-1 p-3">
              <span className="text-sm font-medium">New order received</span>
              <span className="text-xs text-muted-foreground">Order #ORD-1234 from Rahim Ahmed</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex flex-col items-start gap-1 p-3">
              <span className="text-sm font-medium">Low stock alert</span>
              <span className="text-xs text-muted-foreground">5 products are running low on stock</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex flex-col items-start gap-1 p-3">
              <span className="text-sm font-medium">New review</span>
              <span className="text-xs text-muted-foreground">A 5-star review on Wireless Headphones</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2">
              <Avatar className="size-7">
                <AvatarFallback className="bg-emerald-600 text-white text-xs">
                  {user?.name?.charAt(0) || 'A'}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium md:inline-block">
                {user?.name || 'Admin'}
              </span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">{user?.name || 'Admin User'}</p>
                <p className="text-xs text-muted-foreground">{user?.email || 'admin@shopbd.com'}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer">
              <User className="mr-2 size-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer">
              <Settings className="mr-2 size-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer text-red-600">
              <LogOut className="mr-2 size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function AdminContent() {
  const { adminSection } = useUIStore();

  // Dashboard
  if (adminSection === 'dashboard') return <AdminDashboard />;

  // Products
  if (['products', 'products-all', 'products-add', 'products-categories', 'products-brands'].includes(adminSection)) {
    return <AdminProducts />;
  }

  // Orders
  if (adminSection === 'orders') return <AdminOrders />;

  // Customers
  if (adminSection === 'customers') return <AdminCustomers />;

  // Vendors
  if (adminSection === 'vendors' || adminSection === 'vendors-all' || adminSection === 'vendors-commissions') {
    return <AdminVendors />;
  }
  if (adminSection === 'vendors-approvals') return <AdminVendorApprovals />;

  // Inventory
  if (adminSection === 'inventory' || adminSection === 'inventory-warehouses' || adminSection === 'inventory-alerts') {
    return <AdminInventory />;
  }
  if (adminSection === 'inventory-logs') return <AdminInventoryLogs />;
  if (adminSection === 'inventory-adjustments') return <AdminStockAdjustments />;
  if (adminSection === 'inventory-purchase-orders') return <AdminPurchaseOrders />;

  // Marketing
  if (adminSection === 'marketing' || [
    'marketing-coupons', 'marketing-flash-deals', 'marketing-gift-cards',
    'marketing-referrals', 'marketing-loyalty', 'marketing-affiliates',
    'marketing-email-campaigns', 'marketing-push',
  ].includes(adminSection)) {
    return <AdminMarketing />;
  }

  // Payments
  if (adminSection === 'payments' || adminSection === 'payments-transactions' || adminSection === 'payments-webhooks') {
    return <AdminPayments />;
  }
  if (adminSection === 'payments-refunds') return <AdminPaymentRefunds />;

  // Shipping
  if (adminSection === 'shipping' || adminSection === 'shipping-shipments' || adminSection === 'shipping-tracking') {
    return <AdminShipping />;
  }

  // CMS
  if (adminSection === 'cms' || ['cms-pages', 'cms-banners', 'cms-sliders', 'cms-menus', 'cms-blocks'].includes(adminSection)) {
    return <AdminCms />;
  }

  // AI Tools
  if (adminSection === 'ai' || ['ai-description', 'ai-seo', 'ai-tags', 'ai-analysis', 'ai-forecast'].includes(adminSection)) {
    return <AdminAiTools />;
  }

  // Support
  if (adminSection === 'support' || ['support-tickets', 'support-faq', 'support-knowledge-base', 'support-chat'].includes(adminSection)) {
    return <AdminSupport />;
  }

  // Security
  if (adminSection === 'security' || ['security-audit', 'security-events', 'security-login-monitor'].includes(adminSection)) {
    return <AdminSecurity />;
  }

  // Analytics
  if (adminSection === 'analytics') return <AdminAnalytics />;

  // Blog
  if (adminSection === 'blog') return <BlogPlaceholder />;

  // Reviews
  if (adminSection === 'reviews') return <ReviewsPlaceholder />;

  // Settings
  if (adminSection === 'settings') return <AdminSettings />;

  return <AdminDashboard />;
}

function PlaceholderPage({ title, description, icon: Icon }: { title: string; description: string; icon: React.ElementType }) {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="text-center">
        <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/30">
          <Icon className="size-8 text-emerald-600" />
        </div>
        <h2 className="mb-2 text-xl font-semibold">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function BlogPlaceholder() {
  return <PlaceholderPage title="Blog" description="Manage blog posts and content" icon={FileText} />;
}

function ReviewsPlaceholder() {
  return <PlaceholderPage title="Reviews" description="View and moderate product reviews" icon={Star} />;
}

export function AdminLayout() {
  return (
    <SidebarProvider>
      <Sidebar variant="inset" collapsible="icon" className="border-r">
        <SidebarHeader className="p-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" className="gap-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <Store className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
                  <span className="font-semibold text-sm">ShopBD</span>
                  <span className="text-xs text-muted-foreground">Admin Panel</span>
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarNav />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="p-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="sm"
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 cursor-pointer"
                onClick={() => useUIStore.getState().navigate('home')}
              >
                <Store className="h-4 w-4" />
                <span className="group-data-[collapsible=icon]:hidden">View Store</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton size="sm" className="text-xs text-muted-foreground">
                <span className="group-data-[collapsible=icon]:hidden">ShopBD Admin v2.0</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <TopBar />
        <div className="flex-1 overflow-auto">
          <AdminContent />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
