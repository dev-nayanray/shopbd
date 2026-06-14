import { NextRequest, NextResponse } from 'next/server';

// In-memory storage for gateway configs (in production, use database)
const gatewayConfigs: Record<string, {
  id: string;
  name: string;
  key: string;
  enabled: boolean;
  mode: 'sandbox' | 'live';
  apiKey: string;
  secretKey: string;
  extraConfig: Record<string, string>;
  lastTested: string | null;
  testStatus: 'success' | 'failed' | null;
}> = {};

const GATEWAY_DEFAULTS = [
  { key: 'stripe', name: 'Stripe' },
  { key: 'paypal', name: 'PayPal' },
  { key: 'bkash', name: 'bKash' },
  { key: 'nagad', name: 'Nagad' },
  { key: 'sslcommerz', name: 'SSLCommerz' },
  { key: 'rocket', name: 'Rocket' },
];

// Initialize defaults
GATEWAY_DEFAULTS.forEach((gw) => {
  if (!gatewayConfigs[gw.key]) {
    gatewayConfigs[gw.key] = {
      id: `gw-${gw.key}`,
      name: gw.name,
      key: gw.key,
      enabled: false,
      mode: 'sandbox',
      apiKey: '',
      secretKey: '',
      extraConfig: {},
      lastTested: null,
      testStatus: null,
    };
  }
});

export async function GET() {
  try {
    const data = Object.values(gatewayConfigs);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching gateways:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch gateways' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { key, enabled, mode, apiKey, secretKey, extraConfig, name, id } = body;

    if (!key) {
      return NextResponse.json({ success: false, error: 'Gateway key is required' }, { status: 400 });
    }

    const existing = gatewayConfigs[key] || {
      id: `gw-${key}`,
      name: key.charAt(0).toUpperCase() + key.slice(1),
      key,
      enabled: false,
      mode: 'sandbox' as const,
      apiKey: '',
      secretKey: '',
      extraConfig: {},
      lastTested: null,
      testStatus: null,
    };

    gatewayConfigs[key] = {
      ...existing,
      ...(name && { name }),
      ...(enabled !== undefined && { enabled }),
      ...(mode && { mode }),
      ...(apiKey !== undefined && { apiKey }),
      ...(secretKey !== undefined && { secretKey }),
      ...(extraConfig && { extraConfig: { ...existing.extraConfig, ...extraConfig } }),
    };

    return NextResponse.json({
      success: true,
      data: gatewayConfigs[key],
      message: `${gatewayConfigs[key].name} configuration saved`,
    });
  } catch (error) {
    console.error('Error saving gateway:', error);
    return NextResponse.json({ success: false, error: 'Failed to save gateway configuration' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, gateway } = body;

    if (action === 'test') {
      if (!gateway) {
        return NextResponse.json({ success: false, error: 'Gateway key is required' }, { status: 400 });
      }

      const config = gatewayConfigs[gateway];
      if (!config) {
        return NextResponse.json({ success: false, error: 'Gateway not found' }, { status: 404 });
      }

      // Simulate connection test
      const hasKeys = config.apiKey || config.secretKey;
      const isSuccessful = hasKeys ? Math.random() > 0.2 : false;

      gatewayConfigs[gateway] = {
        ...config,
        testStatus: isSuccessful ? 'success' : 'failed',
        lastTested: new Date().toISOString(),
      };

      if (isSuccessful) {
        return NextResponse.json({
          success: true,
          message: `${config.name} connection test successful`,
          data: { gateway, status: 'success', latency: Math.floor(Math.random() * 500) + 100 },
        });
      } else {
        return NextResponse.json({
          success: false,
          error: hasKeys ? 'Connection timeout or invalid credentials' : 'API keys not configured',
          data: { gateway, status: 'failed' },
        }, { status: 400 });
      }
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error testing gateway:', error);
    return NextResponse.json({ success: false, error: 'Gateway test failed' }, { status: 500 });
  }
}
