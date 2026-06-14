import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [drConfigs, circuitBreakers] = await Promise.all([
      db.disasterRecoveryConfig.findMany(),
      db.circuitBreaker.findMany(),
    ]);

    return NextResponse.json({
      disasterRecovery: drConfigs,
      circuitBreakers,
      failover: {
        regions: [
          { id: 'us-east', name: 'US-East', status: 'active', role: 'primary' },
          { id: 'eu-west', name: 'EU-West', status: 'standby', role: 'secondary' },
          { id: 'asia-sg', name: 'Asia-SG', status: 'syncing', role: 'secondary' },
        ],
        history: [],
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch reliability data' }, { status: 500 });
  }
}
