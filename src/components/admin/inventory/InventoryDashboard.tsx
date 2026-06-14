'use client';

import {
  Package,
  Warehouse as WarehouseIcon,
  AlertTriangle,
  ShoppingCart,
  ArrowUpCircle,
  ArrowDownCircle,
  TrendingUp,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/utils-ecommerce';
import type { DashboardData } from './types';

interface InventoryDashboardProps {
  onNavigate: (section: string) => void;
}

export function InventoryDashboard({ onNavigate }: InventoryDashboardProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    setLoading(true);
    try {
      const res = await fetch('/api/inventory/dashboard');
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
      }
    } catch (error) {
      console.error('Failed to fetch inventory dashboard:', error);
    } finally {
      setLoading(false);
    }
  }

  const summary = data?.summary;
  const stockDistribution = data?.stockDistribution || [];
  const recentMovementsChart = data?.recentMovementsChart || [];
  const recentLogs = data?.recentLogs || [];
  const topLowStock = data?.topLowStock || [];

  const summaryCards = summary ? [
    { label: 'Total Products', value: summary.totalProducts, icon: Package, color: 'emerald', bgColor: 'bg-emerald-50 dark:bg-emerald-950/30', textColor: 'text-emerald-600', gradient: 'from-emerald-500 to-emerald-600' },
    { label: 'In Stock', value: summary.inStockProducts, icon: TrendingUp, color: 'teal', bgColor: 'bg-teal-50 dark:bg-teal-950/30', textColor: 'text-teal-600', gradient: 'from-teal-500 to-teal-600' },
    { label: 'Low Stock', value: summary.lowStockProducts, icon: AlertTriangle, color: 'amber', bgColor: 'bg-amber-50 dark:bg-amber-950/30', textColor: 'text-amber-600', gradient: 'from-amber-500 to-amber-600' },
    { label: 'Out of Stock', value: summary.outOfStockProducts, icon: Package, color: 'red', bgColor: 'bg-red-50 dark:bg-red-950/30', textColor: 'text-red-600', gradient: 'from-red-500 to-red-600' },
    { label: 'Warehouses', value: summary.totalWarehouses, icon: WarehouseIcon, color: 'cyan', bgColor: 'bg-cyan-50 dark:bg-cyan-950/30', textColor: 'text-cyan-600', gradient: 'from-cyan-500 to-cyan-600' },
    { label: 'Pending POs', value: summary.pendingPOs, icon: ShoppingCart, color: 'violet', bgColor: 'bg-violet-50 dark:bg-violet-950/30', textColor: 'text-violet-600', gradient: 'from-violet-500 to-violet-600' },
  ] : [];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                  <Skeleton className="size-12 rounded-xl" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card><CardContent className="p-6"><Skeleton className="h-[300px] w-full" /></CardContent></Card>
          <Card><CardContent className="p-6"><Skeleton className="h-[300px] w-full" /></CardContent></Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {summaryCards.map((card) => (
          <Card
            key={card.label}
            className="relative overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => {
              if (card.label === 'Warehouses') onNavigate('inventory-warehouses');
              if (card.label === 'Pending POs') onNavigate('inventory-purchase-orders');
              if (card.label === 'Low Stock' || card.label === 'Out of Stock') onNavigate('inventory-alerts');
            }}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                  <p className={`text-2xl font-bold ${card.textColor}`}>{card.value}</p>
                </div>
                <div className={`flex size-12 items-center justify-center rounded-xl ${card.bgColor}`}>
                  <card.icon className={`size-6 ${card.textColor}`} />
                </div>
              </div>
            </CardContent>
            <div className={`absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r ${card.gradient}`} />
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Stock Distribution Pie Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Stock Distribution</CardTitle>
            <CardDescription>Product stock status breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {stockDistribution.length > 0 && stockDistribution.some((d) => d.value > 0) ? (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={stockDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {stockDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[280px] text-muted-foreground">
                No stock data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Movements Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Stock Movements (7 Days)</CardTitle>
            <CardDescription>Stock in vs out over the past week</CardDescription>
          </CardHeader>
          <CardContent>
            {recentMovementsChart.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={recentMovementsChart}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="stockIn" name="Stock In" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="stockOut" name="Stock Out" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[280px] text-muted-foreground">
                No movement data for the past 7 days
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activity */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <CardDescription>Latest inventory movements</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-80 overflow-y-auto">
              {recentLogs.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No recent activity</p>
              ) : (
                <div className="divide-y">
                  {recentLogs.map((log) => (
                    <div key={log.id} className="flex items-center gap-3 px-4 py-3">
                      {log.quantity >= 0 ? (
                        <ArrowUpCircle className="size-4 text-emerald-500 shrink-0" />
                      ) : (
                        <ArrowDownCircle className="size-4 text-red-500 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{log.product?.name || 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground">
                          {log.warehouse?.name || 'No warehouse'} · {log.type}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`text-sm font-medium ${log.quantity >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                          {log.quantity >= 0 ? '+' : ''}{log.quantity}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatDateTime(log.createdAt)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Low Stock */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="size-5 text-amber-500" />
                  Top Low Stock Products
                </CardTitle>
                <CardDescription>Products needing restock</CardDescription>
              </div>
              <button
                onClick={() => onNavigate('inventory-alerts')}
                className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
              >
                View All →
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-80 overflow-y-auto">
              {topLowStock.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No low stock products</p>
              ) : (
                <div className="divide-y">
                  {topLowStock.map((product) => {
                    const percent = product.lowStockThreshold > 0
                      ? Math.max(0, Math.min(100, (product.stock / product.lowStockThreshold) * 100))
                      : 0;
                    return (
                      <div key={product.id} className="px-4 py-3">
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="text-sm font-medium truncate">{product.name}</p>
                          <Badge
                            variant="secondary"
                            className={`text-xs ${
                              product.stock <= 0
                                ? 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/30 dark:text-amber-400'
                            }`}
                          >
                            {product.stock <= 0 ? 'Out of Stock' : `${product.stock} left`}
                          </Badge>
                        </div>
                        <Progress value={percent} className="h-1.5" />
                        <p className="text-xs text-muted-foreground mt-1">
                          Threshold: {product.lowStockThreshold} · {product.warehouse?.name || 'No warehouse'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default InventoryDashboard;
