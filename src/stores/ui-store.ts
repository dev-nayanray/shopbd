import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ViewMode, HomepageTemplateId } from '@/types';

export type AdminSection =
  | 'dashboard'
  | 'products'
  | 'products-all'
  | 'products-add'
  | 'products-categories'
  | 'products-brands'
  | 'orders'
  | 'customers'
  | 'users'
  | 'users-all'
  | 'users-roles'
  | 'users-permissions'
  | 'users-analytics'
  | 'analytics'
  | 'marketing'
  | 'marketing-coupons'
  | 'marketing-flash-deals'
  | 'marketing-gift-cards'
  | 'marketing-referrals'
  | 'marketing-loyalty'
  | 'marketing-affiliates'
  | 'marketing-email-campaigns'
  | 'marketing-push'
  | 'blog'
  | 'reviews'
  | 'support'
  | 'support-tickets'
  | 'support-faq'
  | 'support-knowledge-base'
  | 'support-chat'
  | 'settings'
  | 'vendors'
  | 'vendors-all'
  | 'vendors-approvals'
  | 'vendors-commissions'
  | 'vendors-payouts'
  | 'vendors-analytics'
  | 'inventory'
  | 'inventory-warehouses'
  | 'inventory-logs'
  | 'inventory-adjustments'
  | 'inventory-purchase-orders'
  | 'inventory-alerts'
  | 'payments'
  | 'payments-transactions'
  | 'payments-gateways'
  | 'payments-refunds'
  | 'payments-webhooks'
  | 'payments-settlements'
  | 'shipping'
  | 'shipping-shipments'
  | 'shipping-tracking'
  | 'shipping-couriers'
  | 'shipping-zones'
  | 'shipping-labels'
  | 'cms'
  | 'cms-pages'
  | 'cms-banners'
  | 'cms-sliders'
  | 'cms-menus'
  | 'cms-blocks'
  | 'ai'
  | 'ai-description'
  | 'ai-seo'
  | 'ai-tags'
  | 'ai-analysis'
  | 'ai-forecast'
  | 'security'
  | 'security-audit'
  | 'security-events'
  | 'security-login-monitor'
  // Phase 3: SaaS Platform
  | 'saas'
  | 'saas-tenants'
  | 'saas-plans'
  | 'saas-subscriptions'
  | 'saas-usage'
  // Phase 3: Theme Builder
  | 'theme-builder'
  | 'theme-config'
  | 'theme-homepage'
  | 'theme-header'
  | 'theme-footer'
  // Phase 3: Analytics Pro
  | 'analytics-pro'
  | 'analytics-revenue'
  | 'analytics-cohort'
  | 'analytics-funnels'
  | 'analytics-clv'
  | 'analytics-retention'
  // Phase 3: Headless API
  | 'headless-api'
  | 'headless-api-keys'
  | 'headless-webhooks'
  // Phase 3: Global Commerce
  | 'global-commerce'
  | 'global-currencies'
  | 'global-languages'
  | 'global-tax-rules'
  | 'global-geo-pricing'
  // Phase 3: Marketplace
  | 'marketplace'
  | 'marketplace-plugins'
  | 'marketplace-installed'
  // Phase 3: Security Pro
  | 'security-pro'
  | 'security-pro-sso'
  | 'security-pro-fraud-rules'
  | 'security-pro-fraud-events'
  | 'security-pro-bot-protection'
  // Phase 3: Observability
  | 'observability'
  | 'observability-errors'
  | 'observability-performance'
  | 'observability-health'
  // Phase 3: Reports
  | 'reports'
  | 'reports-scheduled'
  // Phase 3: AI Engine
  | 'ai-engine'
  | 'ai-engine-recommendations'
  | 'ai-engine-pricing'
  | 'ai-engine-segments'
  | 'ai-engine-forecast'
  // Phase 3: Search
  | 'search'
  | 'search-config'
  | 'search-analytics'
  // Phase 4: Communication
  | 'communication'
  | 'comms-channels'
  | 'comms-messages'
  | 'comms-meetings'
  | 'comms-announcements'
  // Phase 4: HRM
  | 'hrm'
  | 'hrm-dashboard'
  | 'hrm-employees'
  | 'hrm-attendance'
  | 'hrm-leave'
  | 'hrm-payroll'
  | 'hrm-departments'
  | 'hrm-performance'
  // Phase 4: DMS
  | 'dms'
  | 'dms-folders'
  | 'dms-files'
  | 'dms-approvals'
  | 'dms-recent'
  // Phase 4: Security Center
  | 'security-center'
  | 'security-center-dashboard'
  | 'security-center-threats'
  | 'security-center-risk-scores'
  | 'security-center-devices'
  | 'security-center-sessions'
  // Phase 4: CRM
  | 'crm'
  | 'crm-dashboard'
  | 'crm-contacts'
  | 'crm-pipeline'
  | 'crm-tasks'
  | 'crm-activities'
  | 'crm-sales-team'
  // Phase 4: ERP
  | 'erp'
  | 'erp-dashboard'
  | 'erp-chart-of-accounts'
  | 'erp-journal-entries'
  | 'erp-vendor-bills'
  | 'erp-cost-centers'
  | 'erp-financial-statements'
  | 'erp-assets'
  // Phase 4: SCM
  | 'scm'
  | 'scm-suppliers'
  | 'scm-products'
  | 'scm-forecast'
  | 'scm-procurement'
  // Phase 4: BI
  | 'bi'
  | 'bi-dashboards'
  | 'bi-kpis'
  | 'bi-pipelines'
  | 'bi-reports'
  // Phase 4: AI Copilot
  | 'ai-copilot'
  // Phase 4: Workflow
  | 'workflow'
  | 'workflow-list'
  | 'workflow-builder'
  | 'workflow-executions'
  | 'workflow-templates'
  // Phase 4: POS
  | 'pos'
  | 'pos-terminals'
  | 'pos-sessions'
  | 'pos-transactions'
  | 'pos-settings'
  // Phase 4: Omnichannel
  | 'omnichannel'
  | 'omnichannel-channels'
  | 'omnichannel-product-sync'
  | 'omnichannel-order-sync'
  | 'omnichannel-sync-logs'
  // Phase 4: WMS
  | 'wms'
  | 'wms-bins'
  | 'wms-transfers'
  | 'wms-pick-lists'
  | 'wms-pack-orders'
  | 'wms-staff'
  // Phase 4: Data Lake
  | 'data-lake'
  | 'data-lake-events'
  | 'data-lake-warehouse'
  | 'data-lake-cdp'
  | 'data-lake-etl'
  // Phase 4: AI Marketplace
  | 'ai-marketplace'
  | 'ai-marketplace-browse'
  | 'ai-marketplace-installed'
  | 'ai-marketplace-my-agents'
  // Phase 4: Blockchain
  | 'blockchain'
  | 'blockchain-certificates'
  | 'blockchain-supply-chain'
  | 'blockchain-verify'
  // Phase 4: DevOps
  | 'devops'
  | 'devops-deployments'
  | 'devops-infrastructure'
  | 'devops-scaling'
  | 'devops-disaster-recovery'
  // Phase 4: Platform Marketplace
  | 'platform-marketplace'
  | 'platform-marketplace-extensions'
  | 'platform-marketplace-installed'
  | 'platform-marketplace-partners'
  | 'platform-marketplace-reviews'
  // Phase 6: Production Launch & Commercialization
  | 'pricing-engine'
  | 'pricing-engine-plans'
  | 'pricing-engine-features'
  | 'pricing-engine-addons'
  | 'pricing-engine-coupons'
  | 'onboarding'
  | 'onboarding-wizard'
  | 'onboarding-import'
  | 'onboarding-templates'
  | 'production-monitor'
  | 'production-monitor-metrics'
  | 'production-monitor-alerts'
  | 'production-monitor-golive'
  | 'support-ops'
  | 'support-ops-tickets'
  | 'support-ops-sla'
  | 'support-ops-knowledge'
  | 'support-ops-ai-agent'
  | 'sales-pipeline'
  | 'sales-pipeline-leads'
  | 'sales-pipeline-deals'
  | 'sales-pipeline-commissions'
  | 'sales-pipeline-contracts'
  | 'compliance'
  | 'compliance-gdpr'
  | 'compliance-cookie'
  | 'compliance-data-export'
  | 'compliance-policies'
  | 'global-expansion'
  | 'global-expansion-regions'
  | 'global-expansion-languages'
  | 'global-expansion-payments'
  | 'reliability'
  | 'reliability-disaster-recovery'
  | 'reliability-circuit-breakers'
  | 'reliability-failover'
  | 'finance'
  | 'finance-dashboard'
  | 'finance-expenses'
  | 'finance-forecasting'
  | 'growth-analytics'
  | 'growth-analytics-cohorts'
  | 'growth-analytics-funnel'
  | 'growth-analytics-usage'
  | 'launch'
  | 'launch-checklist'
  | 'launch-strategy'
  | 'launch-security';

export type VendorSection =
  | 'dashboard'
  | 'products'
  | 'products-all'
  | 'products-add'
  | 'orders'
  | 'analytics'
  | 'earnings'
  | 'withdrawals'
  | 'reviews'
  | 'settings';

interface UIStore {
  currentView: ViewMode;
  selectedProductSlug: string | null;
  selectedCategorySlug: string | null;
  selectedVendorId: string | null;
  selectedOrderId: string | null;
  isMobileMenuOpen: boolean;
  isSearchOpen: boolean;
  isAuthModalOpen: boolean;
  authModalTab: 'login' | 'register' | 'forgot-password';
  searchQuery: string;
  adminSection: AdminSection;
  vendorSection: VendorSection;
  activeHomepageTemplate: HomepageTemplateId;
  isTemplateSwitcherOpen: boolean;

  // Actions
  navigate: (view: ViewMode, data?: Record<string, string>) => void;
  viewProduct: (slug: string) => void;
  viewCategory: (slug: string) => void;
  viewVendor: (id: string) => void;
  viewOrder: (id: string) => void;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleSearch: () => void;
  closeSearch: () => void;
  openAuthModal: (tab?: 'login' | 'register' | 'forgot-password') => void;
  closeAuthModal: () => void;
  setSearchQuery: (query: string) => void;
  setAdminSection: (section: AdminSection) => void;
  setVendorSection: (section: VendorSection) => void;
  setHomepageTemplate: (template: HomepageTemplateId) => void;
  toggleTemplateSwitcher: () => void;
  closeTemplateSwitcher: () => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
  currentView: 'home',
  selectedProductSlug: null,
  selectedCategorySlug: null,
  selectedVendorId: null,
  selectedOrderId: null,
  isMobileMenuOpen: false,
  isSearchOpen: false,
  isAuthModalOpen: false,
  authModalTab: 'login',
  searchQuery: '',
  adminSection: 'dashboard',
  vendorSection: 'dashboard',
  activeHomepageTemplate: 'modern-ecommerce' as HomepageTemplateId,
  isTemplateSwitcherOpen: false,

  navigate: (view: ViewMode, data?: Record<string, string>) => {
    set({
      currentView: view,
      isMobileMenuOpen: false,
      ...(data || {}),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  viewProduct: (slug: string) => {
    set({ currentView: 'product', selectedProductSlug: slug, isMobileMenuOpen: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  viewCategory: (slug: string) => {
    set({ currentView: 'shop', selectedCategorySlug: slug, isMobileMenuOpen: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  viewVendor: (id: string) => {
    set({ currentView: 'vendor', selectedVendorId: id, isMobileMenuOpen: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  viewOrder: (id: string) => {
    set({ selectedOrderId: id });
  },

  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  toggleSearch: () => set((state) => ({ isSearchOpen: !state.isSearchOpen })),
  closeSearch: () => set({ isSearchOpen: false }),
  openAuthModal: (tab = 'login') => set({ isAuthModalOpen: true, authModalTab: tab }),
  closeAuthModal: () => set({ isAuthModalOpen: false }),
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setAdminSection: (section: AdminSection) => set({ adminSection: section }),
  setVendorSection: (section: VendorSection) => set({ vendorSection: section }),
  setHomepageTemplate: (template: HomepageTemplateId) => set({ activeHomepageTemplate: template }),
  toggleTemplateSwitcher: () => set((state) => ({ isTemplateSwitcherOpen: !state.isTemplateSwitcherOpen })),
  closeTemplateSwitcher: () => set({ isTemplateSwitcherOpen: false }),
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({
        activeHomepageTemplate: state.activeHomepageTemplate,
      }),
    }
  )
);
