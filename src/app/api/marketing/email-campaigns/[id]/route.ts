import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const campaign = await db.emailCampaign.findUnique({
      where: { id },
      include: {
        logs: { take: 50, orderBy: { createdAt: 'desc' } },
      },
    });

    if (!campaign) {
      return NextResponse.json({ success: false, error: 'Campaign not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: campaign });
  } catch (error) {
    console.error('Error fetching email campaign:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch email campaign' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const allowedFields = ['name', 'subject', 'body', 'type', 'targetGroup', 'scheduledAt', 'status'];
    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        data[field] = field === 'scheduledAt' && body[field] ? new Date(body[field]) : body[field];
      }
    }

    // Handle campaign sending
    if (body.status === 'sending' || body.status === 'sent') {
      const campaign = await db.emailCampaign.findUnique({ where: { id } });
      if (!campaign) {
        return NextResponse.json({ success: false, error: 'Campaign not found' }, { status: 404 });
      }

      // Get target emails
      let emails: string[] = [];
      switch (campaign.targetGroup) {
        case 'customers': {
          const users = await db.user.findMany({
            where: { role: 'customer', status: 'active' },
            select: { email: true },
          });
          emails = users.map((u) => u.email);
          break;
        }
        case 'vendors': {
          const vendors = await db.vendorProfile.findMany({
            where: { status: { in: ['approved', 'verified'] } },
            include: { user: { select: { email: true } } },
          });
          emails = vendors.map((v) => v.user.email);
          break;
        }
        case 'newsletter_subscribers': {
          const subs = await db.newsletterSubscriber.findMany({
            where: { isActive: true },
            select: { email: true },
          });
          emails = subs.map((s) => s.email);
          break;
        }
        default: {
          const allUsers = await db.user.findMany({
            where: { status: 'active' },
            select: { email: true },
          });
          emails = allUsers.map((u) => u.email);
        }
      }

      data.totalSent = emails.length;
      data.sentAt = new Date();
      data.status = 'sent';

      // In production, send emails via email service
      // For now, create log entries
      for (const email of emails.slice(0, 100)) { // Limit for demo
        await db.emailCampaignLog.create({
          data: {
            campaignId: id,
            email,
            status: 'sent',
          },
        });
      }
    }

    const campaign = await db.emailCampaign.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, data: campaign, message: 'Campaign updated' });
  } catch (error) {
    console.error('Error updating email campaign:', error);
    return NextResponse.json({ success: false, error: 'Failed to update email campaign' }, { status: 500 });
  }
}
