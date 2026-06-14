'use client';

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Wallet,
  ArrowDownCircle,
  Star,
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
  Plus,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import React, { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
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
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore, type VendorSection } from '@/stores/ui-store';
import { VendorAnalytics } from './VendorAnalytics';
import { VendorDashboard } from './VendorDashboard';
import { VendorEarnings } from './VendorEarnings';
import { VendorOrders } from './VendorOrders';
import { VendorProducts } from './VendorProducts';
import { VendorReviews } from './VendorReviews';
import VendorSettings from './VendorSettings';
import { VendorWithdrawals } from './VendorWithdrawals';

interface NavItem {
  id: VendorSection;
  label: string;
  icon: React.ElementType;
  children?: { id: VendorSection; label: string }[];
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
    ],
  },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'earnings', label: 'Earnings', icon: Wallet },
  { id: 'withdrawals', label: 'Withdrawals', icon: ArrowDownCircle },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function SidebarNav() {
  const { vendorSection, setVendorSection } = useUIStore();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const toggleMenu = (id: string) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isActive = (id: VendorSection) => {
    if (id === vendorSection) return true;
    if (id === 'products' && vendorSection.startsWith('products')) return true;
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
                          isActive={vendorSection === child.id}
                          onClick={() => setVendorSection(child.id)}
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
              onClick={() => setVendorSection(item.id)}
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
  const vendorProfile = user?.vendorProfile;

  return (
    <header className="flex h-14 items-center gap-3 border-b bg-background px-4 lg:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />

      {/* Store Name Badge */}
      <Badge
        variant="outline"
        className="hidden sm:flex items-center gap-1.5 border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-400"
      >
        <Store className="size-3" />
        {vendorProfile?.storeName || 'My Store'}
        {vendorProfile?.status === 'approved' && (
          <span className="size-1.5 rounded-full bg-emerald-500" />
        )}
      </Badge>

      {/* Search */}
      <div className="relative hidden max-w-sm flex-1 md:flex">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input
          placeholder="Search products, orders..."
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
              <Badge className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full p-0 text-[10px] bg-amber-500 text-white">
                3
              </Badge>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="flex flex-col items-start gap-1 p-3">
              <span className="text-sm font-medium">New order received</span>
              <span className="text-xs text-muted-foreground">Order #ORD-1234 needs your attention</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex flex-col items-start gap-1 p-3">
              <span className="text-sm font-medium">Withdrawal processed</span>
              <span className="text-xs text-muted-foreground">৳5,000 has been sent to your bank account</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex flex-col items-start gap-1 p-3">
              <span className="text-sm font-medium">New review</span>
              <span className="text-xs text-muted-foreground">A 5-star review on your product</span>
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
                <AvatarImage src={user?.avatar || undefined} alt={user?.name || ''} />
                <AvatarFallback className="bg-amber-600 text-white text-xs">
                  {user?.name?.charAt(0) || 'V'}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium md:inline-block">
                {user?.name || 'Vendor'}
              </span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">{user?.name || 'Vendor User'}</p>
                <p className="text-xs text-muted-foreground">{user?.email || 'vendor@shopbd.com'}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer">
              <User className="mr-2 size-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => useUIStore.getState().setVendorSection('settings')}
            >
              <Settings className="mr-2 size-4" />
              Store Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="cursor-pointer"
              onClick={() => useUIStore.getState().navigate('home')}
            >
              <Store className="mr-2 size-4" />
              View Storefront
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

function VendorContent() {
  const { vendorSection } = useUIStore();

  switch (vendorSection) {
    case 'dashboard':
      return <VendorDashboard />;
    case 'products':
    case 'products-all':
    case 'products-add':
      return <VendorProducts />;
    case 'orders':
      return <VendorOrders />;
    case 'analytics':
      return <VendorAnalytics />;
    case 'earnings':
      return <VendorEarnings />;
    case 'withdrawals':
      return <VendorWithdrawals />;
    case 'reviews':
      return <VendorReviews />;
    case 'settings':
      return <VendorSettings />;
    default:
      return <VendorDashboard />;
  }
}

export function VendorLayout() {
  return (
    <SidebarProvider>
      <Sidebar variant="inset" collapsible="icon" className="border-r">
        <SidebarHeader className="p-3">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" className="gap-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-amber-600 text-white">
                  <Store className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
                  <span className="font-semibold text-sm">ShopBD</span>
                  <span className="text-xs text-muted-foreground">Vendor Panel</span>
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
                className="text-xs text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 cursor-pointer"
                onClick={() => useUIStore.getState().navigate('home')}
              >
                <Store className="h-4 w-4" />
                <span className="group-data-[collapsible=icon]:hidden">View Storefront</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton size="sm" className="text-xs text-muted-foreground">
                <span className="group-data-[collapsible=icon]:hidden">ShopBD Vendor v1.0</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <TopBar />
        <div className="flex-1 overflow-auto">
          <VendorContent />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default VendorLayout;
