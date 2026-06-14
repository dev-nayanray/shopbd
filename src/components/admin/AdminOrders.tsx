'use client';

import { ShoppingCart, RotateCcw, CreditCard, Package } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OrderAnalyticsCards, OrderCharts } from './orders/OrderAnalytics';
import { OrderDetailView } from './orders/OrderDetailView';
import { OrderListTable } from './orders/OrderListTable';
import { RefundsTab } from './orders/RefundsTab';
import { ReturnsManagement } from './orders/ReturnsManagement';
import type { AdminOrder, OrderDetail, OrderAnalytics } from './orders/types';

const LIMIT = 10;

export function AdminOrders() {
  // List state
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt_desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());

  // Detail state
  const [viewingOrderId, setViewingOrderId] = useState<string | null>(null);
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Analytics state
  const [analytics, setAnalytics] = useState<OrderAnalytics | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  // Tab state
  const [activeTab, setActiveTab] = useState('orders');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: LIMIT.toString(),
      });
      if (search) params.set('search', search);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (paymentStatusFilter !== 'all') params.set('paymentStatus', paymentStatusFilter);
      if (sortBy) params.set('sort', sortBy);

      const res = await fetch(`/api/admin/orders?${params}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
        setTotalPages(data.pagination?.totalPages || 1);
        setTotal(data.pagination?.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, paymentStatusFilter, sortBy]);

  const fetchAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      const res = await fetch('/api/admin/orders/analytics');
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  const fetchOrderDetail = async (orderId: string) => {
    setDetailLoading(true);
    setViewingOrderId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        setOrderDetail(data.order);
      }
    } catch (error) {
      console.error('Failed to fetch order detail:', error);
    } finally {
      setDetailLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string, comment?: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, comment }),
      });
      if (res.ok) {
        fetchOrders();
        fetchAnalytics();
        if (viewingOrderId === orderId) {
          fetchOrderDetail(orderId);
        }
      }
    } catch (error) {
      console.error('Failed to update order status:', error);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
    setSelectedOrders(new Set());
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPage(1);
    setSelectedOrders(new Set());
  };

  const handlePaymentStatusFilter = (value: string) => {
    setPaymentStatusFilter(value);
    setPage(1);
    setSelectedOrders(new Set());
  };

  const handleSortChange = (value: string) => {
    setSortBy(value);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    setSelectedOrders(new Set());
  };

  const handleViewOrder = (orderId: string) => {
    fetchOrderDetail(orderId);
  };

  const handleBackFromDetail = () => {
    setViewingOrderId(null);
    setOrderDetail(null);
  };

  const toggleSelectOrder = (orderId: string) => {
    setSelectedOrders((prev) => {
      const next = new Set(prev);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedOrders.size === orders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(orders.map((o) => o.id)));
    }
  };

  // If viewing a specific order detail
  if (viewingOrderId) {
    return (
      <div className="p-4 lg:p-6">
        <OrderDetailView
          order={orderDetail}
          loading={detailLoading}
          onBack={handleBackFromDetail}
          onUpdateStatus={updateOrderStatus}
        />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-muted-foreground">
            Manage and track customer orders. {total} orders total.
          </p>
        </div>
      </div>

      {/* Analytics Summary */}
      <OrderAnalyticsCards analytics={analytics} loading={analyticsLoading} />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full sm:w-auto flex-wrap h-auto gap-1 bg-muted p-1">
          <TabsTrigger
            value="orders"
            className="gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm text-xs sm:text-sm"
          >
            <ShoppingCart className="size-3.5" />
            Orders
          </TabsTrigger>
          <TabsTrigger
            value="returns"
            className="gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm text-xs sm:text-sm"
          >
            <Package className="size-3.5" />
            Returns
          </TabsTrigger>
          <TabsTrigger
            value="refunds"
            className="gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm text-xs sm:text-sm"
          >
            <CreditCard className="size-3.5" />
            Refunds
          </TabsTrigger>
          <TabsTrigger
            value="analytics"
            className="gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-sm text-xs sm:text-sm"
          >
            <RotateCcw className="size-3.5" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="mt-4 space-y-4">
          <OrderListTable
            orders={orders}
            loading={loading}
            page={page}
            totalPages={totalPages}
            total={total}
            search={search}
            statusFilter={statusFilter}
            paymentStatusFilter={paymentStatusFilter}
            sortBy={sortBy}
            onSearch={handleSearch}
            onStatusFilter={handleStatusFilter}
            onPaymentStatusFilter={handlePaymentStatusFilter}
            onSortChange={handleSortChange}
            onPageChange={handlePageChange}
            onViewOrder={handleViewOrder}
            onUpdateStatus={updateOrderStatus}
            selectedOrders={selectedOrders}
            onToggleSelect={toggleSelectOrder}
            onToggleSelectAll={toggleSelectAll}
          />
        </TabsContent>

        <TabsContent value="returns" className="mt-4">
          <ReturnsManagement />
        </TabsContent>

        <TabsContent value="refunds" className="mt-4">
          <RefundsTab />
        </TabsContent>

        <TabsContent value="analytics" className="mt-4">
          <OrderCharts analytics={analytics} loading={analyticsLoading} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default AdminOrders;
