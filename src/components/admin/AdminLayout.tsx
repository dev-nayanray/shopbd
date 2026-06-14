'use client';

import {
  LayoutDashboard, Package, ShoppingCart, Users, BarChart3, Tag, FileText, Star,
  Headphones, Settings, ChevronDown, ChevronRight, Search, Bell, Moon, Sun, LogOut,
  User, Store, Menu, X, Warehouse, CreditCard, Truck, Layout, Sparkles, Shield, Gift,
  Zap, UserCheck, ClipboardList, RefreshCw, AlertTriangle, Receipt, Globe, MessageCircle,
  Building2, Palette, TrendingUp, Key, Languages, Puzzle, ShieldCheck, Activity,
  FileBarChart, Brain, Search as SearchIcon, Truck as TruckIcon, BarChart3 as BarChart3Icon,
  MessageSquare, GitBranch, Hash, Briefcase, FolderOpen, ShieldAlert, Users as UsersIcon,
  BookOpen, Monitor, Radio, Grid3X3, PackageCheck, Database, Bot, Rocket,
  ShieldCheck as BlockchainIcon, Puzzle as PuzzleIcon,
  DollarSign, Wand2, Scale, Server as ServerIcon, Target,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import React, { useState, Suspense, lazy } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarInset,
  SidebarTrigger, SidebarRail,
} from '@/components/ui/sidebar';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore, type AdminSection } from '@/stores/ui-store';

// ============ LAZY-LOADED ADMIN COMPONENTS ============
// Each component is loaded on demand when its section is viewed

const AdminDashboard = lazy(() => import('./AdminDashboard'));
const AdminProducts = lazy(() => import('./AdminProducts'));
const AdminOrders = lazy(() => import('./AdminOrders'));
const AdminCustomers = lazy(() => import('./AdminCustomers'));
const AdminVendors = lazy(() => import('./AdminVendors'));
const AdminVendorApprovals = lazy(() => import('./AdminVendorApprovals'));
const AdminInventory = lazy(() => import('./AdminInventory'));
const AdminInventoryLogs = lazy(() => import('./AdminInventoryLogs'));
const AdminStockAdjustments = lazy(() => import('./AdminStockAdjustments'));
const AdminPurchaseOrders = lazy(() => import('./AdminPurchaseOrders'));
const AdminMarketing = lazy(() => import('./AdminMarketing'));
const AdminPayments = lazy(() => import('./AdminPayments'));
const AdminShipping = lazy(() => import('./AdminShipping'));
const AdminCms = lazy(() => import('./AdminCms'));
const AdminUsers = lazy(() => import('./AdminUsers'));
const AdminAiTools = lazy(() => import('./AdminAiTools'));
const AdminSupport = lazy(() => import('./AdminSupport'));
const AdminSecurity = lazy(() => import('./AdminSecurity'));
const AdminAnalytics = lazy(() => import('./AdminAnalytics'));
const AdminBlog = lazy(() => import('./AdminBlog'));
const AdminReviews = lazy(() => import('./AdminReviews'));
const AdminSettings = lazy(() => import('./AdminSettings'));

// Phase 3
const AdminSaas = lazy(() => import('./AdminSaas'));
const AdminThemeBuilder = lazy(() => import('./AdminThemeBuilder'));
const AdminAnalyticsPro = lazy(() => import('./AdminAnalyticsPro'));
const AdminHeadlessApi = lazy(() => import('./AdminHeadlessApi'));
const AdminGlobalCommerce = lazy(() => import('./AdminGlobalCommerce'));
const AdminMarketplace = lazy(() => import('./AdminMarketplace'));
const AdminSecurityPro = lazy(() => import('./AdminSecurityPro'));
const AdminObservability = lazy(() => import('./AdminObservability'));
const AdminReports = lazy(() => import('./AdminReports'));
const AdminAiEngine = lazy(() => import('./AdminAiEngine'));
const AdminSearch = lazy(() => import('./AdminSearch'));

// Phase 4
const AdminCrm = lazy(() => import('./AdminCrm'));
const AdminErp = lazy(() => import('./AdminErp'));
const AdminHrm = lazy(() => import('./AdminHrm'));
const AdminDms = lazy(() => import('./AdminDms'));
const AdminSecurityCenter = lazy(() => import('./AdminSecurityCenter'));
const AdminCommunication = lazy(() => import('./AdminCommunication'));
const AdminBi = lazy(() => import('./AdminBi'));
const AdminAiCopilot = lazy(() => import('./AdminAiCopilot'));
const AdminWorkflow = lazy(() => import('./AdminWorkflow'));
const AdminPos = lazy(() => import('./AdminPos'));
const AdminOmnichannel = lazy(() => import('./AdminOmnichannel'));
const AdminWms = lazy(() => import('./AdminWms'));
const AdminScm = lazy(() => import('./AdminScm'));
const AdminDataLake = lazy(() => import('./AdminDataLake'));
const AdminAiMarketplace = lazy(() => import('./AdminAiMarketplace'));
const AdminBlockchain = lazy(() => import('./AdminBlockchain'));
const AdminDevOps = lazy(() => import('./AdminDevOps'));
const AdminPlatformMarketplace = lazy(() => import('./AdminPlatformMarketplace'));

// Phase 6: Production Launch & Commercialization
const AdminPricingEngine = lazy(() => import('./AdminPricingEngine'));
const AdminOnboarding = lazy(() => import('./AdminOnboarding'));
const AdminProductionMonitor = lazy(() => import('./AdminProductionMonitor'));
const AdminSupportOps = lazy(() => import('./AdminSupportOps'));
const AdminSalesPipeline = lazy(() => import('./AdminSalesPipeline'));
const AdminCompliance = lazy(() => import('./AdminCompliance'));
const AdminGlobalExpansion = lazy(() => import('./AdminGlobalExpansion'));
const AdminReliability = lazy(() => import('./AdminReliability'));
const AdminFinance = lazy(() => import('./AdminFinance'));
const AdminGrowthAnalytics = lazy(() => import('./AdminGrowthAnalytics'));
const AdminLaunch = lazy(() => import('./AdminLaunch'));

// ============ SECTION LOADING SKELETON ============

function SectionLoader() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-muted border-t-emerald-600" />
        <p className="text-sm text-muted-foreground animate-pulse">Loading section...</p>
      </div>
    </div>
  );
}

// ============ NAV CONFIG ============

interface NavItem {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  children?: { id: AdminSection; label: string }[];
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  {
    id: 'products', label: 'Products', icon: Package,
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
    id: 'users', label: 'Users & Roles', icon: UserCheck,
    children: [
      { id: 'users-all', label: 'All Users' },
      { id: 'users-roles', label: 'Roles' },
      { id: 'users-permissions', label: 'Permissions' },
      { id: 'users-analytics', label: 'Analytics' },
    ],
  },
  {
    id: 'vendors', label: 'Vendors', icon: UserCheck,
    children: [
      { id: 'vendors-all', label: 'All Vendors' },
      { id: 'vendors-approvals', label: 'Approvals' },
      { id: 'vendors-commissions', label: 'Commissions' },
      { id: 'vendors-payouts', label: 'Payouts' },
      { id: 'vendors-analytics', label: 'Analytics' },
    ],
  },
  {
    id: 'inventory', label: 'Inventory', icon: Warehouse,
    children: [
      { id: 'inventory-warehouses', label: 'Warehouses' },
      { id: 'inventory-logs', label: 'Stock Logs' },
      { id: 'inventory-adjustments', label: 'Adjustments' },
      { id: 'inventory-purchase-orders', label: 'Purchase Orders' },
      { id: 'inventory-alerts', label: 'Alerts' },
    ],
  },
  {
    id: 'marketing', label: 'Marketing', icon: Tag,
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
    id: 'payments', label: 'Payments', icon: CreditCard,
    children: [
      { id: 'payments-transactions', label: 'Transactions' },
      { id: 'payments-gateways', label: 'Gateways' },
      { id: 'payments-refunds', label: 'Refunds' },
      { id: 'payments-webhooks', label: 'Webhooks' },
      { id: 'payments-settlements', label: 'Settlements' },
    ],
  },
  {
    id: 'shipping', label: 'Shipping', icon: Truck,
    children: [
      { id: 'shipping-shipments', label: 'Shipments' },
      { id: 'shipping-tracking', label: 'Tracking' },
      { id: 'shipping-couriers', label: 'Couriers' },
      { id: 'shipping-zones', label: 'Zones' },
      { id: 'shipping-labels', label: 'Labels' },
    ],
  },
  {
    id: 'cms', label: 'CMS', icon: Layout,
    children: [
      { id: 'cms-pages', label: 'Pages' },
      { id: 'cms-banners', label: 'Banners' },
      { id: 'cms-sliders', label: 'Sliders' },
      { id: 'cms-menus', label: 'Menus' },
      { id: 'cms-blocks', label: 'Blocks' },
    ],
  },
  {
    id: 'ai', label: 'AI Tools', icon: Sparkles,
    children: [
      { id: 'ai-description', label: 'Description Gen' },
      { id: 'ai-seo', label: 'SEO Meta' },
      { id: 'ai-tags', label: 'Auto Tags' },
      { id: 'ai-analysis', label: 'Review Analysis' },
      { id: 'ai-forecast', label: 'Sales Forecast' },
    ],
  },
  { id: 'support', label: 'Support', icon: Headphones },
  {
    id: 'security', label: 'Security', icon: Shield,
    children: [
      { id: 'security-audit', label: 'Audit Logs' },
      { id: 'security-events', label: 'Events' },
      { id: 'security-login-monitor', label: 'Login Monitor' },
    ],
  },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'blog', label: 'Blog', icon: FileText },
  { id: 'reviews', label: 'Reviews', icon: Star },
  // Phase 3
  { id: 'saas', label: 'SaaS Platform', icon: Building2 },
  { id: 'theme-builder', label: 'Theme Builder', icon: Palette },
  { id: 'analytics-pro', label: 'Analytics Pro', icon: TrendingUp },
  { id: 'headless-api', label: 'Headless API', icon: Key },
  { id: 'global-commerce', label: 'Global Commerce', icon: Globe },
  { id: 'marketplace', label: 'Marketplace', icon: Puzzle },
  { id: 'security-pro', label: 'Security Pro', icon: ShieldCheck },
  { id: 'observability', label: 'Observability', icon: Activity },
  { id: 'reports', label: 'Reports', icon: FileBarChart },
  { id: 'ai-engine', label: 'AI Engine', icon: Brain },
  { id: 'search', label: 'Search', icon: SearchIcon },
  // Phase 4
  { id: 'crm', label: 'CRM', icon: UsersIcon },
  { id: 'erp', label: 'ERP / Finance', icon: BookOpen },
  { id: 'hrm', label: 'HRM', icon: Briefcase },
  { id: 'dms', label: 'DMS', icon: FolderOpen },
  { id: 'security-center', label: 'Security Center', icon: ShieldAlert },
  { id: 'communication', label: 'Comms Hub', icon: MessageSquare },
  { id: 'bi', label: 'BI Platform', icon: BarChart3Icon },
  { id: 'ai-copilot', label: 'AI Copilot', icon: Bot },
  { id: 'workflow', label: 'Workflows', icon: GitBranch },
  { id: 'pos', label: 'POS System', icon: Monitor },
  { id: 'omnichannel', label: 'Omnichannel', icon: Radio },
  { id: 'wms', label: 'WMS', icon: Grid3X3 },
  { id: 'scm', label: 'Supply Chain', icon: TruckIcon },
  { id: 'data-lake', label: 'Data Lake', icon: Database },
  { id: 'ai-marketplace', label: 'AI Market', icon: Bot },
  { id: 'blockchain', label: 'Blockchain', icon: BlockchainIcon },
  { id: 'devops', label: 'DevOps', icon: Rocket },
  { id: 'platform-marketplace', label: 'Platform Market', icon: PuzzleIcon },
  // Phase 6
  {
    id: 'pricing-engine', label: 'Pricing Engine', icon: DollarSign,
    children: [
      { id: 'pricing-engine-plans', label: 'Plans' },
      { id: 'pricing-engine-features', label: 'Feature Gates' },
      { id: 'pricing-engine-addons', label: 'Add-ons' },
      { id: 'pricing-engine-coupons', label: 'Coupons' },
    ],
  },
  {
    id: 'onboarding', label: 'Onboarding', icon: Wand2,
    children: [
      { id: 'onboarding-wizard', label: 'Setup Wizard' },
      { id: 'onboarding-import', label: 'Import Center' },
      { id: 'onboarding-templates', label: 'Templates' },
    ],
  },
  {
    id: 'production-monitor', label: 'Prod Monitor', icon: Activity,
    children: [
      { id: 'production-monitor-metrics', label: 'Metrics' },
      { id: 'production-monitor-alerts', label: 'Alerts' },
      { id: 'production-monitor-golive', label: 'Go-Live' },
    ],
  },
  {
    id: 'support-ops', label: 'Support Ops', icon: Headphones,
    children: [
      { id: 'support-ops-tickets', label: 'Tickets' },
      { id: 'support-ops-sla', label: 'SLA Config' },
      { id: 'support-ops-knowledge', label: 'Knowledge Base' },
      { id: 'support-ops-ai-agent', label: 'AI Agent' },
    ],
  },
  {
    id: 'sales-pipeline', label: 'Sales Pipeline', icon: Briefcase,
    children: [
      { id: 'sales-pipeline-leads', label: 'Leads' },
      { id: 'sales-pipeline-deals', label: 'Deals' },
      { id: 'sales-pipeline-commissions', label: 'Commissions' },
      { id: 'sales-pipeline-contracts', label: 'Contracts' },
    ],
  },
  {
    id: 'compliance', label: 'Compliance', icon: Scale,
    children: [
      { id: 'compliance-gdpr', label: 'GDPR' },
      { id: 'compliance-cookie', label: 'Cookie Consent' },
      { id: 'compliance-data-export', label: 'Data Export' },
      { id: 'compliance-policies', label: 'Policies' },
    ],
  },
  {
    id: 'global-expansion', label: 'Global Expansion', icon: Globe,
    children: [
      { id: 'global-expansion-regions', label: 'Regions' },
      { id: 'global-expansion-languages', label: 'Languages' },
      { id: 'global-expansion-payments', label: 'Payments' },
    ],
  },
  {
    id: 'reliability', label: 'Reliability', icon: ServerIcon,
    children: [
      { id: 'reliability-disaster-recovery', label: 'Disaster Recovery' },
      { id: 'reliability-circuit-breakers', label: 'Circuit Breakers' },
      { id: 'reliability-failover', label: 'Failover' },
    ],
  },
  {
    id: 'finance', label: 'Finance / CFO', icon: TrendingUp,
    children: [
      { id: 'finance-dashboard', label: 'Dashboard' },
      { id: 'finance-expenses', label: 'Expenses' },
      { id: 'finance-forecasting', label: 'Forecasting' },
    ],
  },
  {
    id: 'growth-analytics', label: 'Growth Analytics', icon: Target,
    children: [
      { id: 'growth-analytics-cohorts', label: 'Cohorts' },
      { id: 'growth-analytics-funnel', label: 'Funnel' },
      { id: 'growth-analytics-usage', label: 'Usage' },
    ],
  },
  { id: 'launch', label: 'Launch', icon: Rocket },
  { id: 'settings', label: 'Settings', icon: Settings },
];

// ============ SIDEBAR NAV ============

function SidebarNav() {
  const { adminSection, setAdminSection } = useUIStore();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const toggleMenu = (id: string) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isActive = (id: AdminSection) => {
    if (id === adminSection) return true;
    const navItem = navItems.find((item) => item.id === id);
    if (navItem?.children) {
      return navItem.children.some((child) => child.id === adminSection);
    }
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

// ============ TOP BAR ============

function TopBar() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuthStore();
  const [searchValue, setSearchValue] = useState('');

  return (
    <header className="flex h-14 items-center gap-3 border-b bg-background px-4 lg:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <div className="relative hidden max-w-sm flex-1 md:flex">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input placeholder="Search anything..." value={searchValue} onChange={(e) => setSearchValue(e.target.value)} className="pl-9 h-9" />
      </div>
      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative size-9">
              <Bell className="size-4" />
              <Badge className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full p-0 text-[10px] bg-red-500 text-white">3</Badge>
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
          </DropdownMenuContent>
        </DropdownMenu>
        <Button variant="ghost" size="icon" className="size-9" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2">
              <Avatar className="size-7">
                <AvatarFallback className="bg-emerald-600 text-white text-xs">{user?.name?.charAt(0) || 'A'}</AvatarFallback>
              </Avatar>
              <span className="hidden text-sm font-medium md:inline-block">{user?.name || 'Admin'}</span>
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
            <DropdownMenuItem className="cursor-pointer"><User className="mr-2 size-4" />Profile</DropdownMenuItem>
            <DropdownMenuItem className="cursor-pointer"><Settings className="mr-2 size-4" />Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="cursor-pointer text-red-600"><LogOut className="mr-2 size-4" />Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

// ============ ADMIN CONTENT ROUTER ============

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

  // Users & Roles
  if (adminSection === 'users' || ['users-all', 'users-roles', 'users-permissions', 'users-analytics'].includes(adminSection)) return <AdminUsers />;

  // Vendors
  if (adminSection === 'vendors' || adminSection === 'vendors-all' || adminSection === 'vendors-commissions' || adminSection === 'vendors-payouts' || adminSection === 'vendors-analytics') return <AdminVendors />;
  if (adminSection === 'vendors-approvals') return <AdminVendorApprovals />;

  // Inventory - all sub-sections handled by AdminInventory tab layout
  if (adminSection === 'inventory' || adminSection === 'inventory-warehouses' || adminSection === 'inventory-alerts' || adminSection === 'inventory-logs' || adminSection === 'inventory-adjustments' || adminSection === 'inventory-purchase-orders') return <AdminInventory />;

  // Marketing
  if (adminSection === 'marketing' || ['marketing-coupons', 'marketing-flash-deals', 'marketing-gift-cards', 'marketing-referrals', 'marketing-loyalty', 'marketing-affiliates', 'marketing-email-campaigns', 'marketing-push'].includes(adminSection)) {
    return <AdminMarketing />;
  }

  // Payments (all sub-sections handled by tab-based AdminPayments)
  if (adminSection === 'payments' || adminSection.startsWith('payments-')) return <AdminPayments />;

  // Shipping
  if (adminSection === 'shipping' || adminSection === 'shipping-shipments' || adminSection === 'shipping-tracking' || adminSection === 'shipping-couriers' || adminSection === 'shipping-zones' || adminSection === 'shipping-labels') return <AdminShipping />;

  // CMS
  if (adminSection === 'cms' || ['cms-pages', 'cms-banners', 'cms-sliders', 'cms-menus', 'cms-blocks'].includes(adminSection)) return <AdminCms />;

  // AI Tools
  if (adminSection === 'ai' || ['ai-description', 'ai-seo', 'ai-tags', 'ai-analysis', 'ai-forecast'].includes(adminSection)) return <AdminAiTools />;

  // Support
  if (adminSection === 'support' || ['support-tickets', 'support-faq', 'support-knowledge-base', 'support-chat'].includes(adminSection)) return <AdminSupport />;

  // Security
  if (adminSection === 'security' || ['security-audit', 'security-events', 'security-login-monitor'].includes(adminSection)) return <AdminSecurity />;

  // Analytics
  if (adminSection === 'analytics') return <AdminAnalytics />;

  // Blog
  if (adminSection === 'blog') return <AdminBlog />;

  // Reviews
  if (adminSection === 'reviews') return <AdminReviews />;

  // Settings
  if (adminSection === 'settings') return <AdminSettings />;

  // ============ Phase 3 ============
  if (adminSection === 'saas' || ['saas-tenants', 'saas-plans', 'saas-subscriptions', 'saas-usage'].includes(adminSection)) return <AdminSaas />;
  if (adminSection === 'theme-builder' || ['theme-config', 'theme-homepage', 'theme-header', 'theme-footer'].includes(adminSection)) return <AdminThemeBuilder />;
  if (adminSection === 'analytics-pro' || ['analytics-revenue', 'analytics-cohort', 'analytics-funnels', 'analytics-clv', 'analytics-retention'].includes(adminSection)) return <AdminAnalyticsPro />;
  if (adminSection === 'headless-api' || ['headless-api-keys', 'headless-webhooks'].includes(adminSection)) return <AdminHeadlessApi />;
  if (adminSection === 'global-commerce' || ['global-currencies', 'global-languages', 'global-tax-rules', 'global-geo-pricing'].includes(adminSection)) return <AdminGlobalCommerce />;
  if (adminSection === 'marketplace' || ['marketplace-plugins', 'marketplace-installed'].includes(adminSection)) return <AdminMarketplace />;
  if (adminSection === 'security-pro' || ['security-pro-sso', 'security-pro-fraud-rules', 'security-pro-fraud-events', 'security-pro-bot-protection'].includes(adminSection)) return <AdminSecurityPro />;
  if (adminSection === 'observability' || ['observability-errors', 'observability-performance', 'observability-health'].includes(adminSection)) return <AdminObservability />;
  if (adminSection === 'reports' || adminSection === 'reports-scheduled') return <AdminReports />;
  if (adminSection === 'ai-engine' || ['ai-engine-recommendations', 'ai-engine-pricing', 'ai-engine-segments', 'ai-engine-forecast'].includes(adminSection)) return <AdminAiEngine />;
  if (adminSection === 'search' || ['search-config', 'search-analytics'].includes(adminSection)) return <AdminSearch />;

  // ============ Phase 4 ============
  if (adminSection === 'scm' || ['scm-suppliers', 'scm-products', 'scm-forecast', 'scm-procurement'].includes(adminSection)) return <AdminScm />;
  if (adminSection === 'bi' || ['bi-dashboards', 'bi-kpis', 'bi-pipelines', 'bi-reports'].includes(adminSection)) return <AdminBi />;
  if (adminSection === 'ai-copilot') return <AdminAiCopilot />;
  if (adminSection === 'workflow' || ['workflow-list', 'workflow-builder', 'workflow-executions', 'workflow-templates'].includes(adminSection)) return <AdminWorkflow />;
  if (adminSection === 'communication' || ['comms-channels', 'comms-messages', 'comms-meetings', 'comms-announcements'].includes(adminSection)) return <AdminCommunication />;
  if (adminSection === 'hrm' || ['hrm-dashboard', 'hrm-employees', 'hrm-attendance', 'hrm-leave', 'hrm-payroll', 'hrm-departments', 'hrm-performance'].includes(adminSection)) return <AdminHrm />;
  if (adminSection === 'dms' || ['dms-folders', 'dms-files', 'dms-approvals', 'dms-recent'].includes(adminSection)) return <AdminDms />;
  if (adminSection === 'security-center' || ['security-center-dashboard', 'security-center-threats', 'security-center-risk-scores', 'security-center-devices', 'security-center-sessions'].includes(adminSection)) return <AdminSecurityCenter />;
  if (adminSection === 'crm' || ['crm-dashboard', 'crm-contacts', 'crm-pipeline', 'crm-tasks', 'crm-activities', 'crm-sales-team'].includes(adminSection)) return <AdminCrm />;
  if (adminSection === 'erp' || ['erp-dashboard', 'erp-chart-of-accounts', 'erp-journal-entries', 'erp-vendor-bills', 'erp-cost-centers', 'erp-financial-statements', 'erp-assets'].includes(adminSection)) return <AdminErp />;
  if (adminSection === 'pos' || ['pos-terminals', 'pos-sessions', 'pos-transactions', 'pos-settings'].includes(adminSection)) return <AdminPos />;
  if (adminSection === 'omnichannel' || ['omnichannel-channels', 'omnichannel-product-sync', 'omnichannel-order-sync', 'omnichannel-sync-logs'].includes(adminSection)) return <AdminOmnichannel />;
  if (adminSection === 'wms' || ['wms-bins', 'wms-transfers', 'wms-pick-lists', 'wms-pack-orders', 'wms-staff'].includes(adminSection)) return <AdminWms />;
  if (adminSection === 'data-lake' || ['data-lake-events', 'data-lake-warehouse', 'data-lake-cdp', 'data-lake-etl'].includes(adminSection)) return <AdminDataLake />;
  if (adminSection === 'ai-marketplace' || ['ai-marketplace-browse', 'ai-marketplace-installed', 'ai-marketplace-my-agents'].includes(adminSection)) return <AdminAiMarketplace />;
  if (adminSection === 'blockchain' || ['blockchain-certificates', 'blockchain-supply-chain', 'blockchain-verify'].includes(adminSection)) return <AdminBlockchain />;
  if (adminSection === 'devops' || ['devops-deployments', 'devops-infrastructure', 'devops-scaling', 'devops-disaster-recovery'].includes(adminSection)) return <AdminDevOps />;
  if (adminSection === 'platform-marketplace' || ['platform-marketplace-extensions', 'platform-marketplace-installed', 'platform-marketplace-partners', 'platform-marketplace-reviews'].includes(adminSection)) return <AdminPlatformMarketplace />;

  // ============ Phase 6 ============
  if (adminSection === 'pricing-engine' || ['pricing-engine-plans', 'pricing-engine-features', 'pricing-engine-addons', 'pricing-engine-coupons'].includes(adminSection)) return <AdminPricingEngine />;
  if (adminSection === 'onboarding' || ['onboarding-wizard', 'onboarding-import', 'onboarding-templates'].includes(adminSection)) return <AdminOnboarding />;
  if (adminSection === 'production-monitor' || ['production-monitor-metrics', 'production-monitor-alerts', 'production-monitor-golive'].includes(adminSection)) return <AdminProductionMonitor />;
  if (adminSection === 'support-ops' || ['support-ops-tickets', 'support-ops-sla', 'support-ops-knowledge', 'support-ops-ai-agent'].includes(adminSection)) return <AdminSupportOps />;
  if (adminSection === 'sales-pipeline' || ['sales-pipeline-leads', 'sales-pipeline-deals', 'sales-pipeline-commissions', 'sales-pipeline-contracts'].includes(adminSection)) return <AdminSalesPipeline />;
  if (adminSection === 'compliance' || ['compliance-gdpr', 'compliance-cookie', 'compliance-data-export', 'compliance-policies'].includes(adminSection)) return <AdminCompliance />;
  if (adminSection === 'global-expansion' || ['global-expansion-regions', 'global-expansion-languages', 'global-expansion-payments'].includes(adminSection)) return <AdminGlobalExpansion />;
  if (adminSection === 'reliability' || ['reliability-disaster-recovery', 'reliability-circuit-breakers', 'reliability-failover'].includes(adminSection)) return <AdminReliability />;
  if (adminSection === 'finance' || ['finance-dashboard', 'finance-expenses', 'finance-forecasting'].includes(adminSection)) return <AdminFinance />;
  if (adminSection === 'growth-analytics' || ['growth-analytics-cohorts', 'growth-analytics-funnel', 'growth-analytics-usage'].includes(adminSection)) return <AdminGrowthAnalytics />;
  if (adminSection === 'launch' || ['launch-checklist', 'launch-strategy', 'launch-security'].includes(adminSection)) return <AdminLaunch />;

  return <AdminDashboard />;
}

// ============ PLACEHOLDER ============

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

// ============ ADMIN LAYOUT ============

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
                <span className="group-data-[collapsible=icon]:hidden">ShopBD CommerceOS v6.0</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>

        <SidebarRail />
      </Sidebar>

      <SidebarInset>
        <TopBar />
        <div className="flex-1 overflow-auto">
          <Suspense fallback={<SectionLoader />}>
            <AdminContent />
          </Suspense>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default AdminLayout;
