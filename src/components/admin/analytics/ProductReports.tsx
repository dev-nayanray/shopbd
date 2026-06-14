'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatPriceShort } from '@/lib/utils-ecommerce';

// Mock data
const BEST_SELLERS = [
  { id: '1', name: 'Wireless Bluetooth Headphones', category: 'Electronics', sold: 245, revenue: 367500, stock: 52 },
  { id: '2', name: 'Cotton T-Shirt Premium', category: 'Fashion', sold: 198, revenue: 59400, stock: 150 },
  { id: '3', name: 'Smart Watch Pro', category: 'Electronics', sold: 167, revenue: 250500, stock: 23 },
  { id: '4', name: 'Organic Face Cream', category: 'Beauty', sold: 145, revenue: 43500, stock: 89 },
  { id: '5', name: 'Yoga Mat Premium', category: 'Sports', sold: 132, revenue: 26400, stock: 67 },
  { id: '6', name: 'LED Desk Lamp', category: 'Home & Living', sold: 118, revenue: 23600, stock: 45 },
  { id: '7', name: 'Running Shoes Elite', category: 'Sports', sold: 105, revenue: 157500, stock: 38 },
  { id: '8', name: 'Stainless Steel Water Bottle', category: 'Home & Living', sold: 95, revenue: 9500, stock: 200 },
];

const MOST_VIEWED = [
  { id: '1', name: 'Wireless Bluetooth Headphones', views: 12500, conversionRate: 2.8 },
  { id: '3', name: 'Smart Watch Pro', views: 9800, conversionRate: 2.2 },
  { id: '2', name: 'Cotton T-Shirt Premium', views: 8600, conversionRate: 3.1 },
  { id: '5', name: 'Yoga Mat Premium', views: 7200, conversionRate: 2.5 },
  { id: '4', name: 'Organic Face Cream', views: 6100, conversionRate: 3.4 },
];

const CATEGORY_PERFORMANCE = [
  { category: 'Electronics', products: 45, revenue: 850000, avgPrice: 1500, stockValue: 1250000 },
  { category: 'Fashion', products: 120, revenue: 520000, avgPrice: 300, stockValue: 380000 },
  { category: 'Home & Living', products: 80, revenue: 340000, avgPrice: 450, stockValue: 450000 },
  { category: 'Beauty', products: 65, revenue: 280000, avgPrice: 300, stockValue: 220000 },
  { category: 'Sports', products: 40, revenue: 210000, avgPrice: 1200, stockValue: 320000 },
];

export default function ProductReports() {
  const totalInventoryValue = CATEGORY_PERFORMANCE.reduce((sum, c) => sum + c.stockValue, 0);

  return (
    <div className="space-y-6">
      {/* Inventory Value Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div>
              <p className="text-sm text-muted-foreground">Total Inventory Value</p>
              <p className="text-2xl font-bold text-emerald-600">{formatPriceShort(totalInventoryValue)}</p>
            </div>
            <Badge variant="outline">{CATEGORY_PERFORMANCE.length} Categories</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Best Sellers Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Best Sellers</CardTitle>
          <CardDescription>Top performing products by sales volume</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px]">#</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Sold</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {BEST_SELLERS.map((product, i) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{i + 1}</TableCell>
                    <TableCell className="max-w-[200px] truncate">{product.name}</TableCell>
                    <TableCell><Badge variant="secondary" className="text-xs">{product.category}</Badge></TableCell>
                    <TableCell className="text-right">{product.sold}</TableCell>
                    <TableCell className="text-right">{formatPriceShort(product.revenue)}</TableCell>
                    <TableCell className="text-right">
                      <span className={product.stock < 30 ? 'text-red-500 font-medium' : ''}>{product.stock}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Most Viewed Products */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Most Viewed Products</CardTitle>
          <CardDescription>Products with highest page views</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOST_VIEWED} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                <YAxis type="category" dataKey="name" width={160} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} tickFormatter={(v: string) => v.length > 20 ? v.slice(0, 20) + '...' : v} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="views" fill="#f59e0b" radius={[0, 4, 4, 0]} name="Views" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Product Performance by Category */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Performance by Category</CardTitle>
          <CardDescription>Category-wise product metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CATEGORY_PERFORMANCE}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="category" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }} />
                <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }} formatter={(value: number) => [formatPriceShort(value), '']} />
                <Bar dataKey="revenue" fill="#10b981" radius={[4, 4, 0, 0]} name="Revenue" />
                <Bar dataKey="stockValue" fill="#d1d5db" radius={[4, 4, 0, 0]} name="Stock Value" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Value Report */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Inventory Value Report</CardTitle>
          <CardDescription>Stock value by category</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Products</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Avg Price</TableHead>
                  <TableHead className="text-right">Stock Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {CATEGORY_PERFORMANCE.map((cat) => (
                  <TableRow key={cat.category}>
                    <TableCell className="font-medium">{cat.category}</TableCell>
                    <TableCell className="text-right">{cat.products}</TableCell>
                    <TableCell className="text-right">{formatPriceShort(cat.revenue)}</TableCell>
                    <TableCell className="text-right">{formatPriceShort(cat.avgPrice)}</TableCell>
                    <TableCell className="text-right">{formatPriceShort(cat.stockValue)}</TableCell>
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
