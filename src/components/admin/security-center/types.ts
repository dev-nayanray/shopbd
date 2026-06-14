export interface SecurityDashboard {
  id?: string;
  threatLevel: string;
  activeThreats: number;
  blockedAttacks: number;
  vulnerableEndpoints: number;
  complianceScore: number;
  activeSessions?: number;
  lastScanAt: string | null;
}

export interface UserRiskScore {
  id: string;
  userId: string;
  score: number;
  factors: string | null;
  lastEvaluated: string;
}

export interface DeviceTrust {
  id: string;
  userId: string;
  deviceId: string;
  deviceName: string | null;
  deviceType: string | null;
  os: string | null;
  browser: string | null;
  ip: string | null;
  isTrusted: boolean;
  lastSeenAt: string | null;
  location: string | null;
}

export interface SessionMonitor {
  id: string;
  userId: string;
  sessionId: string;
  ip: string | null;
  userAgent: string | null;
  location: string | null;
  startedAt: string;
  lastActivity: string;
  isActive: boolean;
}

export const THREAT_LEVEL_COLORS: Record<string, string> = {
  low: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const RISK_LEVEL_COLORS: Record<string, string> = {
  low: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export function getRiskLevel(score: number): string {
  if (score >= 75) return 'critical';
  if (score >= 50) return 'high';
  if (score >= 25) return 'medium';
  return 'low';
}
