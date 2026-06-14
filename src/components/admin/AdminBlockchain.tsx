'use client';

import {
  BarChart3, Link2, FileCheck, Fingerprint,
} from 'lucide-react';
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { BlockchainOverview } from './blockchain/BlockchainOverview';
import { Certificates } from './blockchain/Certificates';
import { SupplyChain } from './blockchain/SupplyChain';
import { Verify } from './blockchain/Verify';

type BlockchainTab = 'overview' | 'certificates' | 'supply-chain' | 'verify';

const TAB_CONFIG: Array<{
  value: BlockchainTab;
  label: string;
  icon: React.ElementType;
  adminSection: AdminSection;
}> = [
  { value: 'overview', label: 'Overview', icon: BarChart3, adminSection: 'blockchain' },
  { value: 'certificates', label: 'Certificates', icon: FileCheck, adminSection: 'blockchain-certificates' },
  { value: 'supply-chain', label: 'Supply Chain', icon: Link2, adminSection: 'blockchain-supply-chain' },
  { value: 'verify', label: 'Verify', icon: Fingerprint, adminSection: 'blockchain-verify' },
];

function sectionToTab(section: AdminSection): BlockchainTab {
  const match = TAB_CONFIG.find(t => t.adminSection === section);
  return match ? match.value : 'overview';
}

export function AdminBlockchain() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = sectionToTab(adminSection);

  function handleTabChange(value: string) {
    const tab = value as BlockchainTab;
    const match = TAB_CONFIG.find(t => t.value === tab);
    if (match) setAdminSection(match.adminSection);
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Blockchain Readiness</h1>
        <p className="text-muted-foreground">Digital certificates, supply chain verification, and integrity checks</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex-wrap h-auto gap-1 bg-muted/50 p-1">
          {TAB_CONFIG.map(tab => (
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

        <TabsContent value="overview" className="mt-4"><BlockchainOverview /></TabsContent>
        <TabsContent value="certificates" className="mt-4"><Certificates /></TabsContent>
        <TabsContent value="supply-chain" className="mt-4"><SupplyChain /></TabsContent>
        <TabsContent value="verify" className="mt-4"><Verify /></TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminBlockchain;
