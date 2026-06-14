import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tenantId = searchParams.get('tenantId');
    const days = parseInt(searchParams.get('days') || '30');

    const cutoffDate = new Date(Date.now() - days * 86400000);

    const where: Record<string, unknown> = {
      createdAt: { gte: cutoffDate },
    };
    if (tenantId) where.tenantId = tenantId;

    // Popular queries
    const popularQueries = await db.searchQuery.groupBy({
      by: ['query'],
      where,
      _count: { query: true },
      _avg: { results: true },
      orderBy: { _count: { query: 'desc' } },
      take: 20,
    });

    // Zero results queries
    const zeroResultQueries = await db.searchQuery.groupBy({
      by: ['query'],
      where: { ...where, results: 0 },
      _count: { query: true },
      orderBy: { _count: { query: 'desc' } },
      take: 20,
    });

    // Total searches
    const totalSearches = await db.searchQuery.count({ where });

    // Searches with zero results
    const zeroResultCount = await db.searchQuery.count({
      where: { ...where, results: 0 },
    });

    // Click-through rate (queries that resulted in a product click)
    const clickedSearches = await db.searchQuery.count({
      where: { ...where, clickedProductId: { not: null } },
    });

    const ctr = totalSearches > 0 ? (clickedSearches / totalSearches) * 100 : 0;

    // Average results per search
    const avgResults = await db.searchQuery.aggregate({
      _avg: { results: true },
      where,
    });

    // Daily search volume
    const dailySearches = await db.searchQuery.findMany({
      where,
      select: { createdAt: true },
    });

    const dailyVolume: Record<string, number> = {};
    for (const search of dailySearches) {
      const day = new Date(search.createdAt).toISOString().split('T')[0];
      dailyVolume[day] = (dailyVolume[day] || 0) + 1;
    }

    const dailyTrend = Object.entries(dailyVolume)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }));

    // Search source distribution
    const sourceDistribution = await db.searchQuery.groupBy({
      by: ['source'],
      where,
      _count: true,
    });

    // Unique search terms
    const uniqueTerms = await db.searchQuery.groupBy({
      by: ['query'],
      where,
    });

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalSearches,
          uniqueSearchTerms: uniqueTerms.length,
          zeroResultRate: totalSearches > 0 ? (zeroResultCount / totalSearches) * 100 : 0,
          clickThroughRate: Math.round(ctr * 100) / 100,
          avgResultsPerSearch: Math.round((avgResults._avg.results || 0) * 100) / 100,
        },
        popularQueries: popularQueries.map(q => ({
          query: q.query,
          count: q._count.query,
          avgResults: Math.round((q._avg.results || 0) * 100) / 100,
        })),
        zeroResultQueries: zeroResultQueries.map(q => ({
          query: q.query,
          count: q._count.query,
        })),
        dailyTrend,
        sourceDistribution: sourceDistribution.map(s => ({
          source: s.source || 'unknown',
          count: s._count,
        })),
      },
    });
  } catch (error) {
    console.error('Error fetching search analytics:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch search analytics' }, { status: 500 });
  }
}
