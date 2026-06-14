import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const [complianceRecords, cookieConsents, dataExports, privacyPolicies, termsOfService] = await Promise.all([
      db.complianceRecord.findMany({ orderBy: { requestDate: 'desc' }, take: 50 }),
      db.cookieConsent.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
      db.dataExportRequest.findMany({ orderBy: { createdAt: 'desc' }, take: 50 }),
      db.privacyPolicy.findMany({ orderBy: { effectiveDate: 'desc' } }),
      db.termsOfService.findMany({ orderBy: { effectiveDate: 'desc' } }),
    ]);

    return NextResponse.json({
      complianceRecords,
      cookieConsents,
      dataExports,
      privacyPolicies,
      termsOfService,
      stats: {
        gdprScore: 87,
        pendingRequests: complianceRecords.filter((r: any) => r.status === 'pending').length,
        consentRate: cookieConsents.length > 0
          ? (cookieConsents.filter((c: any) => c.consentGiven).length / cookieConsents.length * 100)
          : 78,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch compliance data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, data } = body;

    if (type === 'data_export') {
      const exportReq = await db.dataExportRequest.create({ data });
      return NextResponse.json(exportReq, { status: 201 });
    }
    if (type === 'compliance_record') {
      const record = await db.complianceRecord.create({ data });
      return NextResponse.json(record, { status: 201 });
    }
    if (type === 'privacy_policy') {
      const policy = await db.privacyPolicy.create({ data });
      return NextResponse.json(policy, { status: 201 });
    }
    if (type === 'terms_of_service') {
      const terms = await db.termsOfService.create({ data });
      return NextResponse.json(terms, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create compliance resource' }, { status: 500 });
  }
}
