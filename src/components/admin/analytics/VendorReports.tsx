'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatPriceShort } from '@/lib/utils-ecommerce';

// Mock data
const VENDOR_PERFORMANCE = [
  { id: '1', storeName: 'TechHub BD', totalSales: 450, totalRevenue: 675000, commissionEarned: 67500, rating: 4.8, productsCount: 52 },
  { id: '2', storeName: 'Fashion Palace', totalSales: 380, totalRevenue: 114000, commissionEarned: 11400, rating: 4.5, productsCount: 120 },
  { id: '3', storeName: 'Home Essentials', totalSales: 210, totalRevenue: 94500, commissionEarned: 9450, rating: 4.3, productsCount: 85 },
  { id: '4', storeName: 'Beauty Corner', totalSales: 185, totalRevenue: 55500, commissionEarned: 5550, rating: 4.6, productsCount: 65 },
  { id: '5', storeName: 'Sports Zone', totalSales: 150, totalRevenue: 180000, commissionEarned: 18000, rating: 4.2, productsCount: 40 },
  { id: '6', storeName: 'Book Paradise', totalSales: 120, totalRevenue: 36000, commissionEarned: 3600, rating: 4.7, productsCount: 200 },
];

const COMMISSION_DATA = [
  { month: 'Jan', commission: 52000 },
  { month: 'Feb', commission: 48000 },
  { month: 'Mar', commission: 61000 },
  { month: 'Apr', commission: 55000 },
  { month: 'May', commission: 67000 },
  { month: 'Jun', commission: 72000 },
];

const VENDOR_CATEGORY_SALES = [
  { vendor: 'TechHub BD', Electronics: 400000, Fashion: 50000, Home: 125000, Others: 100000 },
  { vendor: 'Fashion Palace', Electronics: 10000, Fashion: 80000, Home: 14000, Others: 10000 },
  { vendor: 'Home Essentials', Electronics: 5000, Fashion: 10000, Home: 70000, Others: 9500 },
];

export default function VendorReports() {
  const totalCommission = VENDOR_PERFORMANCE.reduce((sum, v) => sum + v.commissionEarned, 0);
  const totalRevenue = VENDOR_PERFORMANCE.reduce((sum, v) => sum + v.totalRevenue, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Vendor Revenue</p>
            <p className="text-2xl font-bold text-emerald-600">{formatPriceShort(totalRevenue)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Commission Earned</p>
            <p className="text-2xl font-bold text-amber-600">{formatPriceShort(totalCommission)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Active Vendors</p>
            <p className="text-2xl font-bold text-teal-600">{VENDOR_PERFORMANCE.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Vendor Performance Ranking */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vendor Performance Ranking</CardTitle>
          <CardDescription>Ranked by total revenue</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">Rank</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead className="text-right">Sales</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Commission</TableHead>
                  <TableHead className="text-center">Rating</TableHead>
                  <TableHead className="text-right">Products</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {VENDOR_PERFORMANCE
                  .sort((a, b) => b.totalRevenue - a.totalRevenue)
                  .map((vendor, i) => (
                    <TableRow key={vendor.id}>
                      <TableCell>
                        <Badge variant={i < 3 ? 'default' : 'secondary'} className="text-xs">
                          {i + 1}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{vendor.storeName}</TableCell>
                      <TableCell className="text-right">{vendor.totalSales}</TableCell>
                      <TableCell className="text-right">{formatPriceShort(vendor.totalRevenue)}</TableCell>
                      <TableCell className="text-right text-amber-600">{formatPriceShort(vendor.commissionEarned)}</TableCell>
                      <TableCell className="text-center">
                        <span className="flex items-center justify-center gap-1">
                          <span className="text-amber-500">★</span>
                          {vendor.rating}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">{vendor.productsCount}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Commission Earned Report */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Commission Earned</CardTitle>
          <CardDescription>Monthly commission trend</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={COMMISSION_DATA}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [formatPriceShort(value), 'Commission']} />
                <Bar dataKey="commission" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Vendor Sales by Category */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vendor Sales by Category</CardTitle>
          <CardDescription>Category-wise sales breakdown per vendor</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={VENDOR_CATEGORY_SALES}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="vendor" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [formatPriceShort(value), '']} />
                <Bar dataKey="Electronics" stackId="a" fill="#10b981" />
                <Bar dataKey="Fashion" stackId="a" fill="#f59e0b" />
                <Bar dataKey="Home" stackId="a" fill="#8b5cf6" />
                <Bar dataKey="Others" stackId="a" fill="#94a3b8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
