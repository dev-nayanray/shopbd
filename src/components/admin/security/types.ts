export interface AuditLog {
  id: string;
  userId: string | null;
  action: string;
  entity: string | null;
  entityId: string | null;
  oldValues: Record<string, unknown> | string | null;
  newValues: Record<string, unknown> | string | null;
  ip: string | null;
  userAgent: string | null;
  user?: { id: string; name: string; email: string; role?: string } | null;
  createdAt: string;
}

export interface SecurityEvent {
  id: string;
  type: string;
  severity: string;
  details: string | Record<string, unknown> | null;
  ip: string | null;
  userId: string | null;
  user?: { id: string; name: string } | null;
  resolved: boolean;
  resolvedAt: string | null;
  createdAt: string;
}

export interface LoginLog {
  id: string;
  userId: string | null;
  action: string;
  ip: string | null;
  userAgent: string | null;
  user?: { id: string; name: string } | null;
  createdAt: string;
}

export type SecuritySection =
  | 'security'
  | 'security-audit'
  | 'security-events'
  | 'security-login-monitor';
