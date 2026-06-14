export interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  avatar: string | null;
  phone: string | null;
  company: string | null;
  jobTitle: string | null;
  department: string | null;
  status: string;
  lastLoginAt: string | null;
  lastLoginIp: string | null;
  lastLoginDevice: string | null;
  loginCount: number;
  emailVerifiedAt: string | null;
  twoFactorEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  userRoles?: { id: string; role: { id: string; name: string; label: string; color: string } }[];
}

export interface AdminRole {
  id: string;
  name: string;
  label: string;
  description: string | null;
  isSystem: boolean;
  color: string;
  priority: number;
  _count?: { userRoles: number; rolePermissions: number };
  rolePermissions?: { permission: { id: string; name: string; label: string; category: string } }[];
}

export interface AdminPermission {
  id: string;
  name: string;
  label: string;
  category: string;
  description: string | null;
}

export interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  newRegistrations: number;
  userGrowth: { month: string; count: number }[];
  usersByRole: { role: string; count: number }[];
  usersByStatus: { status: string; count: number }[];
}
