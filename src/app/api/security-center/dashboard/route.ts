import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const dashboard = await db.securityDashboard.findFirst({
      orderBy: { updatedAt: 'desc' },
    });

    const [threatEvents, blockedCount, activeSessions] = await Promise.all([
      db.fraudEvent.count({ where: { resolved: false } }),
      db.fraudEvent.count({ where: { action: 'blocked' } }),
      db.sessionMonitor.count({ where: { isActive: true } }),
    ]);

    const result = dashboard
      ? {
          ...dashboard,
          activeThreats: threatEvents,
          blockedAttacks: blockedCount,
          activeSessions,
        }
      : {
          threatLevel: 'low',
          activeThreats: threatEvents,
          blockedAttacks: blockedCount,
          vulnerableEndpoints: 0,
          complianceScore: 100,
          activeSessions,
          lastScanAt: null,
          scanResults: null,
        };

    return NextResponse.json(result);
  } catch (error) {
    console.error('[SECURITY_DASHBOARD_GET]', error);
    return NextResponse.json({ error: 'Failed to fetch security dashboard' }, { status: 500 });
  }
}
