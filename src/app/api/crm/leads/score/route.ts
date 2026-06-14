import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { contactIds } = body;

    if (!contactIds || !Array.isArray(contactIds)) {
      return NextResponse.json({ error: 'contactIds array is required' }, { status: 400 });
    }

    const contacts = await db.crmContact.findMany({
      where: { id: { in: contactIds } },
      include: {
        activities: true,
        communications: true,
        deals: true,
        tasks: true,
      },
    });

    const scored = contacts.map((contact) => {
      let score = 0;

      // Activity scoring
      score += Math.min(contact.activities.length * 5, 25);

      // Communication scoring
      score += Math.min(contact.communications.length * 3, 20);

      // Deal scoring
      const activeDeals = contact.deals.filter(
        (d) => !['closed_won', 'closed_lost'].includes(d.stage)
      );
      score += Math.min(activeDeals.length * 10, 20);

      // Won deals bonus
      const wonDeals = contact.deals.filter((d) => d.stage === 'closed_won');
      score += wonDeals.length * 10;

      // Value scoring
      if (contact.value > 10000) score += 15;
      else if (contact.value > 5000) score += 10;
      else if (contact.value > 1000) score += 5;

      // Lifecycle stage scoring
      const stageScores: Record<string, number> = {
        evangelist: 10,
        customer: 8,
        opportunity: 6,
        sql: 4,
        mql: 2,
        lead: 1,
        subscriber: 0,
      };
      score += stageScores[contact.lifecycleStage] || 0;

      // Recency bonus
      if (contact.lastContactedAt) {
        const daysSince = Math.floor(
          (Date.now() - new Date(contact.lastContactedAt).getTime()) / (1000 * 60 * 60 * 24)
        );
        if (daysSince < 7) score += 10;
        else if (daysSince < 30) score += 5;
      }

      return { contactId: contact.id, score: Math.min(score, 100) };
    });

    // Update scores in database
    await Promise.all(
      scored.map((s) =>
        db.crmContact.update({
          where: { id: s.contactId },
          data: { leadScore: s.score },
        })
      )
    );

    return NextResponse.json({ scored });
  } catch (error) {
    console.error('Lead scoring error:', error);
    return NextResponse.json({ error: 'Failed to calculate lead scores' }, { status: 500 });
  }
}
