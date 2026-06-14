'use client';

import { Star, MessageSquare, Clock, TrendingUp } from 'lucide-react';
import React from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { ReviewSummary, RatingDistribution } from './types';

const PIE_COLORS = ['#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#94a3b8'];

const VOLUME_TREND = [
  { month: 'Jan', reviews: 45 },
  { month: 'Feb', reviews: 52 },
  { month: 'Mar', reviews: 38 },
  { month: 'Apr', reviews: 65 },
  { month: 'May', reviews: 58 },
  { month: 'Jun', reviews: 72 },
];

const SENTIMENT_DATA = [
  { name: 'Positive', value: 65, color: '#10b981' },
  { name: 'Neutral', value: 25, color: '#f59e0b' },
  { name: 'Negative', value: 10, color: '#ef4444' },
];

interface ReviewAnalyticsProps {
  summary: ReviewSummary;
  distribution: RatingDistribution;
}

export default function ReviewAnalytics({ summary, distribution }: ReviewAnalyticsProps) {
  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Total Reviews</p>
              <MessageSquare className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold">{summary.totalReviews}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Average Rating</p>
              <Star className="h-4 w-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-amber-600">{summary.averageRating.toFixed(1)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Response Rate</p>
              <TrendingUp className="h-4 w-4 text-teal-600" />
            </div>
            <p className="text-2xl font-bold text-teal-600">{summary.responseRate}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Pending</p>
              <Clock className="h-4 w-4 text-rose-600" />
            </div>
            <p className="text-2xl font-bold text-rose-600">{summary.pendingCount}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Rating Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Rating Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[5, 4, 3, 2, 1].map(s => ({ stars: `${s}★`, count: distribution[s as keyof RatingDistribution] }))}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="stars" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="count" name="Reviews" radius={[4, 4, 0, 0]}>
                    {[5, 4, 3, 2, 1].map((_, i) => (
                      <Cell key={`cell-${i}`} fill={PIE_COLORS[i]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Sentiment Analysis Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sentiment Analysis</CardTitle>
            <CardDescription>AI-powered sentiment breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={SENTIMENT_DATA} cx="50%" cy="50%" outerRadius={100} dataKey="value" nameKey="name" strokeWidth={2} stroke="hsl(var(--background))" label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {SENTIMENT_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Review Volume Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Review Volume Trend</CardTitle>
          <CardDescription>Number of reviews over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={VOLUME_TREND}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Line type="monotone" dataKey="reviews" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="Reviews" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
