'use client';

import { Truck, Package, MapPin, Globe, FileText, BarChart3 } from 'lucide-react';
import React, { useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { CourierIntegration } from './shipping/CourierIntegration';
import { Shipments } from './shipping/Shipments';
import { ShippingAnalytics } from './shipping/ShippingAnalytics';
import { ShippingLabels } from './shipping/ShippingLabels';
import { ShippingZones } from './shipping/ShippingZones';
import { Tracking } from './shipping/Tracking';

const TAB_CONFIG: { value: string; label: string; icon: React.ElementType; section: AdminSection }[] = [
  { value: 'analytics', label: 'Overview', icon: BarChart3, section: 'shipping' },
  { value: 'shipments', label: 'Shipments', icon: Package, section: 'shipping-shipments' },
  { value: 'tracking', label: 'Tracking', icon: MapPin, section: 'shipping-tracking' },
  { value: 'couriers', label: 'Couriers', icon: Truck, section: 'shipping-couriers' },
  { value: 'zones', label: 'Zones', icon: Globe, section: 'shipping-zones' },
  { value: 'labels', label: 'Labels', icon: FileText, section: 'shipping-labels' },
];

function sectionToTab(section: AdminSection): string {
  const match = TAB_CONFIG.find((t) => t.section === section);
  return match?.value || 'analytics';
}

export function AdminShipping() {
  const adminSection = useUIStore((s) => s.adminSection);
  const setAdminSection = useUIStore((s) => s.setAdminSection);

  const activeTab = useMemo(() => sectionToTab(adminSection), [adminSection]);

  function handleTabChange(value: string) {
    const match = TAB_CONFIG.find((t) => t.value === value);
    if (match) {
      setAdminSection(match.section);
    }
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Shipping</h1>
        <p className="text-muted-foreground">Manage shipments, couriers, zones, and delivery tracking</p>
      </div>

      {/* Tab Navigation */}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <div className="overflow-x-auto">
          <TabsList className="w-full sm:w-auto">
            {TAB_CONFIG.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="gap-1.5 text-xs sm:text-sm">
                <tab.icon className="size-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="analytics" className="mt-6">
          <ShippingAnalytics />
        </TabsContent>

        <TabsContent value="shipments" className="mt-6">
          <Shipments />
        </TabsContent>

        <TabsContent value="tracking" className="mt-6">
          <Tracking />
        </TabsContent>

        <TabsContent value="couriers" className="mt-6">
          <CourierIntegration />
        </TabsContent>

        <TabsContent value="zones" className="mt-6">
          <ShippingZones />
        </TabsContent>

        <TabsContent value="labels" className="mt-6">
          <ShippingLabels />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminShipping;
