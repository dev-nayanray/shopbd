'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useUIStore } from '@/stores/ui-store';
import { HOMEPAGE_TEMPLATES } from '@/types';
import type { HomepageTemplateId } from '@/types';
import type { ComponentType } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layout, X, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/card';

// Dynamic import - only one template loaded at a time
const templateLoaders: Record<HomepageTemplateId, () => Promise<{ default: ComponentType }>> = {
  'modern-ecommerce': () => import('./templates/ModernEcommerceTemplate'),
  'electronics-store': () => import('./templates/ElectronicsStoreTemplate'),
  'fashion-store': () => import('./templates/FashionStoreTemplate'),
  'furniture-store': () => import('./templates/FurnitureStoreTemplate'),
  'marketplace': () => import('./templates/MarketplaceTemplate'),
};

function TemplateLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-muted border-t-amber-600" />
          <Layout className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-muted-foreground animate-pulse">Loading template...</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Preparing your homepage</p>
        </div>
      </div>
    </div>
  );
}

function TemplateSwitcher() {
  const { activeHomepageTemplate, isTemplateSwitcherOpen, setHomepageTemplate, closeTemplateSwitcher } = useUIStore();

  if (!isTemplateSwitcherOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={closeTemplateSwitcher}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-4xl max-h-[85vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <Card className="p-0 overflow-hidden border-0 shadow-2xl">
            {/* Header */}
            <div className="relative bg-gradient-to-r from-amber-600 via-orange-500 to-amber-700 p-6 md:p-8">
              <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/10 blur-3xl -translate-y-1/2 translate-x-1/2" />
              <button
                onClick={closeTemplateSwitcher}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="relative z-10">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Choose Homepage Template</h2>
                <p className="text-white/80 text-sm md:text-base">
                  Select a design that matches your brand. Switch anytime without losing data.
                </p>
              </div>
            </div>

            {/* Templates Grid */}
            <div className="p-6 md:p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {HOMEPAGE_TEMPLATES.map((template) => {
                  const isActive = template.id === activeHomepageTemplate;
                  return (
                    <motion.button
                      key={template.id}
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setHomepageTemplate(template.id);
                        closeTemplateSwitcher();
                      }}
                      className={`relative text-left rounded-2xl border-2 p-5 transition-all duration-300 ${
                        isActive
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/20 shadow-lg shadow-amber-500/20'
                          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-amber-300 dark:hover:border-amber-700 hover:shadow-md'
                      }`}
                    >
                      {isActive && (
                        <div className="absolute top-3 right-3 h-6 w-6 rounded-full bg-amber-500 flex items-center justify-center">
                          <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                        </div>
                      )}

                      {/* Preview Emoji */}
                      <div className="text-4xl mb-3">{template.preview}</div>

                      {/* Name */}
                      <h3 className="font-bold text-base mb-1">{template.name}</h3>

                      {/* Description */}
                      <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{template.description}</p>

                      {/* Features */}
                      <div className="space-y-1">
                        {template.features.slice(0, 3).map((feature, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <ChevronRight className="h-3 w-3 text-amber-500" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>

                      {/* Active Badge */}
                      {isActive && (
                        <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-medium">
                          <div className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                          Active
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default function HomeTemplateManager() {
  const activeHomepageTemplate = useUIStore((s) => s.activeHomepageTemplate);
  const [TemplateComponent, setTemplateComponent] = useState<ComponentType | null>(null);
  const [loading, setLoading] = useState(true);

  const loadTemplate = useCallback(async (templateId: HomepageTemplateId) => {
    setLoading(true);
    try {
      const loader = templateLoaders[templateId];
      const module = await loader();
      setTemplateComponent(() => module.default);
    } catch (error) {
      console.error('Failed to load template:', error);
      // Fallback to modern-ecommerce
      if (templateId !== 'modern-ecommerce') {
        const fallbackModule = await templateLoaders['modern-ecommerce']();
        setTemplateComponent(() => fallbackModule.default);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTemplate(activeHomepageTemplate);
  }, [activeHomepageTemplate, loadTemplate]);

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeHomepageTemplate}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {loading ? (
            <TemplateLoader />
          ) : TemplateComponent ? (
            <TemplateComponent />
          ) : (
            <TemplateLoader />
          )}
        </motion.div>
      </AnimatePresence>
      <TemplateSwitcher />
    </>
  );
}
