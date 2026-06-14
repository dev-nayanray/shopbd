'use client';

import { Star } from 'lucide-react';
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { RatingDistribution } from './types';

interface RatingsOverviewProps {
  distribution: RatingDistribution;
  averageRating: number;
  totalReviews: number;
}

const RATING_TREND = [
  { month: 'Jan', avg: 4.2 },
  { month: 'Feb', avg: 4.3 },
  { month: 'Mar', avg: 4.1 },
  { month: 'Apr', avg: 4.4 },
  { month: 'May', avg: 4.5 },
  { month: 'Jun', avg: 4.3 },
];

export default function RatingsOverview({ distribution, averageRating, totalReviews }: RatingsOverviewProps) {
  const maxCount = Math.max(...Object.values(distribution), 1);

  return (
    <div className="space-y-6">
      {/* Average Rating Display */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="text-center">
              <p className="text-5xl font-bold text-emerald-600">{averageRating.toFixed(1)}</p>
              <div className="flex items-center gap-0.5 justify-center mt-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-5 w-5 ${i < Math.round(averageRating) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-1">{totalReviews} reviews</p>
            </div>

            <div className="flex-1 w-full space-y-2">
              {([5, 4, 3, 2, 1] as const).map((stars) => (
                <div key={stars} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-8">{stars}★</span>
                  <Progress value={(distribution[stars] / maxCount) * 100} className="h-3 flex-1" />
                  <span className="text-sm text-muted-foreground w-12 text-right">{distribution[stars]}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rating Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Rating Trend</CardTitle>
          <CardDescription>Average rating over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={RATING_TREND}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis domain={[0, 5]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="avg" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="Average Rating" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Rating Distribution Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Rating Distribution</CardTitle>
          <CardDescription>Number of reviews per star rating</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[5, 4, 3, 2, 1].map(s => ({ stars: `${s} Star`, count: distribution[s as keyof RatingDistribution] }) )}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="stars" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} name="Reviews" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
