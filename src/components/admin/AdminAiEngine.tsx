'use client';

import {
  Brain, Sparkles, DollarSign, Users, TrendingUp, BarChart3,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { AiEngineOverview } from './ai-engine/AiEngineOverview';
import { DynamicPricingTab } from './ai-engine/DynamicPricingTab';
import { ForecastTab } from './ai-engine/ForecastTab';
import { RecommendationsTab } from './ai-engine/RecommendationsTab';
import { SegmentsTab } from './ai-engine/SegmentsTab';

type AiTab = 'overview' | 'recommendations' | 'pricing' | 'segments' | 'forecast';

const TAB_CONFIG: Array<{
  value: AiTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'ai-engine' },
  { value: 'recommendations', label: 'Recommendations', icon: Sparkles, adminSection: 'ai-engine-recommendations' },
  { value: 'pricing', label: 'Pricing', icon: DollarSign, adminSection: 'ai-engine-pricing' },
  { value: 'segments', label: 'Segments', icon: Users, adminSection: 'ai-engine-segments' },
  { value: 'forecast', label: 'Forecast', icon: TrendingUp, adminSection: 'ai-engine-forecast' },
];

function sectionToTab(section: AdminSection): AiTab {
  const match = TAB_CONFIG.find((t) => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminAiEngine() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as AiTab;
    const match = TAB_CONFIG.find((t) => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Brain className="size-6 text-emerald-600" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Commerce Engine</h1>
          <p className="text-muted-foreground">AI-powered recommendations, pricing, segments and forecasting</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {TAB_CONFIG.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="gap-1.5 text-xs data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <tab.icon className="size-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-4"><AiEngineOverview /></TabsContent>
        <TabsContent value="recommendations" className="mt-4"><RecommendationsTab /></TabsContent>
        <TabsContent value="pricing" className="mt-4"><DynamicPricingTab /></TabsContent>
        <TabsContent value="segments" className="mt-4"><SegmentsTab /></TabsContent>
        <TabsContent value="forecast" className="mt-4"><ForecastTab /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminAiEngine;
