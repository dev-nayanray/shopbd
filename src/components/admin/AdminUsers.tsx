'use client';

import {
  BarChart3,
  Key,
  LayoutDashboard,
  Shield,
  Users,
} from 'lucide-react';
import React from 'react';
import { useUIStore, type AdminSection } from '@/stores/ui-store';
import { PermissionsTab } from './users/PermissionsTab';
import { RolesTab } from './users/RolesTab';
import { UsersAnalytics } from './users/UsersAnalytics';
import { UsersList } from './users/UsersList';
import { UsersOverview } from './users/UsersOverview';

interface TabConfig {
  id: AdminSection;
  label: string;
  icon: React.ElementType;
  description: string;
}

const TABS: TabConfig[] = [
  { id: 'users', label: 'Overview', icon: LayoutDashboard, description: 'Users overview and stats' },
  { id: 'users-all', label: 'All Users', icon: Users, description: 'Manage user accounts' },
  { id: 'users-roles', label: 'Roles', icon: Shield, description: 'Configure user roles' },
  { id: 'users-permissions', label: 'Permissions', icon: Key, description: 'Manage permissions' },
  { id: 'users-analytics', label: 'Analytics', icon: BarChart3, description: 'User analytics' },
];

function getTabFromSection(section: AdminSection): AdminSection {
  if (section === 'users' || section.startsWith('users-')) return section;
  return 'users';
}

export function AdminUsers() {
  const { adminSection, setAdminSection } = useUIStore();
  const activeTab = getTabFromSection(adminSection);

  const handleTabChange = (tabId: AdminSection) => {
    setAdminSection(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return <UsersOverview />;
      case 'users-all':
        return <UsersList />;
      case 'users-roles':
        return <RolesTab />;
      case 'users-permissions':
        return <PermissionsTab />;
      case 'users-analytics':
        return <UsersAnalytics />;
      default:
        return <UsersOverview />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
          <Users className="size-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-sm text-muted-foreground">
            Manage users, roles, and permissions
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b">
        <nav className="flex gap-1 overflow-x-auto -mb-px" role="tablist">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                className={`
                  flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap
                  transition-colors rounded-t-lg
                  ${
                    isActive
                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/30'
                  }
                `}
                onClick={() => handleTabChange(tab.id)}
              >
                <tab.icon className="size-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.slice(0, 3)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div>{renderTabContent()}</div>
    </div>
  );
}

export default AdminUsers;
