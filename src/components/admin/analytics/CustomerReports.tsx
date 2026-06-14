'use client';

import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatPriceShort } from '@/lib/utils-ecommerce';

const PIE_COLORS = ['#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

// Mock data
const NEW_VS_RETURNING = [
  { name: 'New', value: 450, color: '#10b981' },
  { name: 'Returning', value: 320, color: '#f59e0b' },
];

const CLV_DISTRIBUTION = [
  { range: '৳0-5k', customers: 180, percentage: 28 },
  { range: '৳5k-15k', customers: 220, percentage: 35 },
  { range: '৳15k-30k', customers: 120, percentage: 19 },
  { range: '৳30k-50k', customers: 75, percentage: 12 },
  { range: '৳50k+', customers: 35, percentage: 6 },
];

const ACQUISITION_CHANNELS = [
  { channel: 'Organic Search', count: 280, percentage: 38 },
  { channel: 'Social Media', count: 150, percentage: 20 },
  { channel: 'Direct', count: 120, percentage: 16 },
  { channel: 'Email', count: 85, percentage: 12 },
  { channel: 'Referral', count: 60, percentage: 8 },
  { channel: 'Paid Ads', count: 45, percentage: 6 },
];

const TOP_CUSTOMERS = [
  { id: '1', name: 'Rahim Ahmed', email: 'rahim@example.com', totalSpent: 125000, orders: 32 },
  { id: '2', name: 'Fatima Begum', email: 'fatima@example.com', totalSpent: 98000, orders: 24 },
  { id: '3', name: 'Karim Hossain', email: 'karim@example.com', totalSpent: 87000, orders: 19 },
  { id: '4', name: 'Nusrat Jahan', email: 'nusrat@example.com', totalSpent: 72000, orders: 21 },
  { id: '5', name: 'Imran Khan', email: 'imran@example.com', totalSpent: 65000, orders: 17 },
  { id: '6', name: 'Sabrina Akter', email: 'sabrina@example.com', totalSpent: 58000, orders: 15 },
  { id: '7', name: 'Tanvir Islam', email: 'tanvir@example.com', totalSpent: 52000, orders: 14 },
  { id: '8', name: 'Mita Das', email: 'mita@example.com', totalSpent: 48000, orders: 12 },
];

export default function CustomerReports() {
  return (
    <div className="space-y-6">
      {/* New vs Returning */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">New vs Returning Customers</CardTitle>
            <CardDescription>Customer acquisition breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={NEW_VS_RETURNING} cx="50%" cy="50%" outerRadius={100} dataKey="value" nameKey="name" strokeWidth={2} stroke="hsl(var(--background))" label={({ name, percent }: { name: string; percent: number }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {NEW_VS_RETURNING.map((entry, index) => (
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

        {/* Customer Lifetime Value Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Customer Lifetime Value</CardTitle>
            <CardDescription>Distribution of CLV ranges</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CLV_DISTRIBUTION}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="range" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                  <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                  <Bar dataKey="customers" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Acquisition Channels */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Acquisition Channels</CardTitle>
          <CardDescription>Where your customers come from</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ACQUISITION_CHANNELS.map((ch) => (
              <div key={ch.channel} className="flex items-center justify-between p-3 rounded-lg border">
                <div>
                  <p className="text-sm font-medium">{ch.channel}</p>
                  <p className="text-xs text-muted-foreground">{ch.count} customers</p>
                </div>
                <Badge variant="secondary">{ch.percentage}%</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Customers */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top Customers</CardTitle>
          <CardDescription>Highest spending customers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">#</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Total Spent</TableHead>
                  <TableHead className="text-right">Orders</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {TOP_CUSTOMERS.map((customer, i) => (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{i + 1}</TableCell>
                    <TableCell>{customer.name}</TableCell>
                    <TableCell className="text-muted-foreground">{customer.email}</TableCell>
                    <TableCell className="text-right font-medium text-emerald-600">{formatPriceShort(customer.totalSpent)}</TableCell>
                    <TableCell className="text-right">{customer.orders}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
