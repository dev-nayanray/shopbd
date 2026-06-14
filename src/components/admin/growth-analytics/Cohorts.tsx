'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const cohortMonths = ['Jan 24', 'Feb 24', 'Mar 24', 'Apr 24', 'May 24', 'Jun 24'];
const cohortSizes = [1240, 1380, 1520, 1650, 1790, 1940];

// Retention percentages: rows=cohort, cols=month offset
const retentionMatrix: number[][] = [
  [100, 62, 48, 38, 32, 28],
  [100, 65, 50, 40, 34, 0],
  [100, 68, 52, 42, 0, 0],
  [100, 70, 55, 0, 0, 0],
  [100, 72, 0, 0, 0, 0],
  [100, 0, 0, 0, 0, 0],
];

const revenuePerCohort = [
  { cohort: 'Jan 24', revenue: 896000 },
  { cohort: 'Feb 24', revenue: 972000 },
  { cohort: 'Mar 24', revenue: 1124000 },
  { cohort: 'Apr 24', revenue: 1289000 },
  { cohort: 'May 24', revenue: 1432000 },
  { cohort: 'Jun 24', revenue: 1552000 },
];

const getHeatColor = (val: number) => {
  if (val === 0) return 'bg-muted/30';
  if (val >= 70) return 'bg-emerald-500 text-white';
  if (val >= 50) return 'bg-emerald-400 text-white';
  if (val >= 35) return 'bg-emerald-300 text-emerald-900';
  if (val >= 25) return 'bg-emerald-200 text-emerald-900';
  return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100';
};

export function Cohorts() {
  return (
    <div className="space-y-6">
      {/* Retention Heatmap */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Cohort Retention Table</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="py-2 px-2 text-left text-muted-foreground font-medium">Cohort</th>
                  <th className="py-2 px-2 text-right text-muted-foreground font-medium">Size</th>
                  {cohortMonths.map((m, i) => (
                    <th key={m} className="py-2 px-2 text-center text-muted-foreground font-medium">M{i}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {retentionMatrix.map((row, ri) => (
                  <tr key={cohortMonths[ri]} className="border-b last:border-0">
                    <td className="py-1.5 px-2 font-medium">{cohortMonths[ri]}</td>
                    <td className="py-1.5 px-2 text-right text-muted-foreground">{cohortSizes[ri].toLocaleString()}</td>
                    {row.map((val, ci) => (
                      <td key={ci} className="py-1.5 px-1 text-center">
                        <span className={`inline-block min-w-[2.5rem] rounded px-1 py-0.5 text-xs font-medium ${getHeatColor(val)}`}>
                          {val > 0 ? `${val}%` : '-'}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Revenue per Cohort */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Revenue per Cohort</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenuePerCohort}>
                <XAxis dataKey="cohort" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v) => `৳${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => `৳${v.toLocaleString()}`} />
                <Bar dataKey="revenue" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Cohorts;
