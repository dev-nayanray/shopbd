'use client';

import {
  User, Package, Heart, MapPin, Bell, Settings, LogOut,
  ChevronRight, Star, Eye, Truck, Clock, CheckCircle2,
  Phone, Mail, Edit2, Plus
} from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatPriceShort, formatDate, getStatusColor, getStarRating } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';
import { useWishlistStore } from '@/stores/wishlist-store';
import type { Order, Address } from '@/types';

export function CustomerDashboard() {
  const { user, logout } = useAuthStore();
  const { navigate } = useUIStore();
  const { items: wishlistItems, fetchWishlist } = useWishlistStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const userId = user?.id || 'demo-customer-id';
    Promise.all([
      fetch(`/api/orders?userId=${userId}`).then((r) => r.json()),
      fetchWishlist(userId),
    ]).then(([ordersData]) => {
      setOrders(ordersData.orders || []);
      setIsLoading(false);
    });
  }, [user, fetchWishlist]);

  const handleLogout = async () => {
    await logout();
    navigate('home');
    toast.info('You have been logged out');
  };

  const orderStats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    processing: orders.filter((o) => ['processing', 'confirmed'].includes(o.status)).length,
    shipped: orders.filter((o) => o.status === 'shipped').length,
    completed: orders.filter((o) => ['delivered', 'completed'].includes(o.status)).length,
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xl">
                {user?.name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">Welcome, {user?.name || 'User'}!</h1>
              <p className="text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Orders', value: orderStats.total, icon: Package, color: 'text-blue-600' },
            { label: 'Pending', value: orderStats.pending, icon: Clock, color: 'text-yellow-600' },
            { label: 'Processing', value: orderStats.processing, icon: Truck, color: 'text-purple-600' },
            { label: 'Completed', value: orderStats.completed, icon: CheckCircle2, color: 'text-green-600' },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <stat.icon className={`h-8 w-8 ${stat.color}`} />
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="w-full justify-start flex-wrap h-auto gap-1 bg-muted/50 p-1">
            <TabsTrigger value="orders" className="gap-2">
              <Package className="h-4 w-4" /> Orders
            </TabsTrigger>
            <TabsTrigger value="wishlist" className="gap-2">
              <Heart className="h-4 w-4" /> Wishlist
            </TabsTrigger>
            <TabsTrigger value="profile" className="gap-2">
              <User className="h-4 w-4" /> Profile
            </TabsTrigger>
            <TabsTrigger value="addresses" className="gap-2">
              <MapPin className="h-4 w-4" /> Addresses
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="h-4 w-4" /> Notifications
            </TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle>My Orders</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold text-lg">No orders yet</h3>
                    <p className="text-muted-foreground text-sm mt-1">Start shopping to see your orders here</p>
                    <Button className="mt-4 bg-amber-600 hover:bg-amber-700" onClick={() => navigate('shop')}>
                      Shop Now
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <Dialog key={order.id}>
                        <div className="border rounded-lg p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                          onClick={() => setSelectedOrder(order)}>
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <span className="font-semibold text-sm">#{order.orderNumber}</span>
                              <Badge className={getStatusColor(order.status)}>
                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                              </Badge>
                              <Badge variant="outline" className={getStatusColor(order.paymentStatus)}>
                                {order.paymentStatus === 'paid' ? 'Paid' : 'Payment Pending'}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</span>
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">
                                {order.items.length} item{order.items.length > 1 ? 's' : ''}
                              </span>
                              {order.items.slice(0, 3).map((item, i) => (
                                <div key={i} className="w-8 h-8 rounded bg-muted overflow-hidden relative">
                                  {item.productImage && (
                                    <Image src={item.productImage} alt="" fill className="object-cover" unoptimized />
                                  )}
                                </div>
                              ))}
                              {order.items.length > 3 && (
                                <span className="text-xs text-muted-foreground">+{order.items.length - 3} more</span>
                              )}
                            </div>
                            <span className="font-semibold">{formatPriceShort(order.totalAmount)}</span>
                          </div>
                        </div>

                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Order #{order.orderNumber}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="flex gap-2 flex-wrap">
                              <Badge className={getStatusColor(order.status)}>
                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                              </Badge>
                              <Badge variant="outline">{order.paymentMethod?.toUpperCase()}</Badge>
                              <span className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</span>
                            </div>

                            {/* Order Timeline */}
                            <div className="space-y-3">
                              <h4 className="font-semibold text-sm">Order Timeline</h4>
                              {order.statusHistory?.map((h, i) => (
                                <div key={i} className="flex items-start gap-3">
                                  <div className="w-2 h-2 rounded-full bg-amber-500 mt-2" />
                                  <div>
                                    <p className="text-sm font-medium capitalize">{h.status}</p>
                                    <p className="text-xs text-muted-foreground">{formatDate(h.createdAt)}</p>
                                    {h.comment && <p className="text-xs text-muted-foreground">{h.comment}</p>}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <Separator />

                            {/* Order Items */}
                            <div className="space-y-3">
                              <h4 className="font-semibold text-sm">Items</h4>
                              {order.items.map((item) => (
                                <div key={item.id} className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded bg-muted overflow-hidden relative">
                                    {item.productImage && (
                                      <Image src={item.productImage} alt={item.productName} fill className="object-cover" unoptimized />
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <p className="text-sm font-medium">{item.productName}</p>
                                    <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                                  </div>
                                  <span className="text-sm font-semibold">{formatPriceShort(item.totalPrice)}</span>
                                </div>
                              ))}
                            </div>

                            <Separator />

                            {/* Totals */}
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between"><span>Subtotal</span><span>{formatPriceShort(order.subtotal)}</span></div>
                              <div className="flex justify-between"><span>Shipping</span><span>{formatPriceShort(order.shippingCost)}</span></div>
                              <div className="flex justify-between"><span>Tax</span><span>{formatPriceShort(order.taxAmount)}</span></div>
                              {order.discountAmount > 0 && (
                                <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatPriceShort(order.discountAmount)}</span></div>
                              )}
                              <Separator />
                              <div className="flex justify-between font-semibold text-base">
                                <span>Total</span><span>{formatPriceShort(order.totalAmount)}</span>
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Wishlist Tab */}
          <TabsContent value="wishlist">
            <Card>
              <CardHeader>
                <CardTitle>My Wishlist</CardTitle>
              </CardHeader>
              <CardContent>
                {wishlistItems.length === 0 ? (
                  <div className="text-center py-12">
                    <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold text-lg">Your wishlist is empty</h3>
                    <p className="text-muted-foreground text-sm mt-1">Save items you love for later</p>
                    <Button className="mt-4 bg-amber-600 hover:bg-amber-700" onClick={() => navigate('shop')}>
                      Browse Products
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {wishlistItems.map((item) => (
                      <Card key={item.id} className="overflow-hidden group cursor-pointer"
                        onClick={() => navigate('product', { selectedProductSlug: item.product.slug })}>
                        <div className="aspect-square relative overflow-hidden bg-muted">
                          <Image
                            src={item.product.mainImage || '/placeholder.png'}
                            alt={item.product.name}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                            unoptimized
                          />
                        </div>
                        <CardContent className="p-3">
                          <h4 className="font-medium text-sm line-clamp-2">{item.product.name}</h4>
                          <p className="font-semibold text-sm mt-1">{formatPriceShort(item.product.price)}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <Avatar className="h-20 w-20">
                    <AvatarFallback className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-2xl">
                      {user?.name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold">{user?.name}</h3>
                    <p className="text-muted-foreground">{user?.email}</p>
                    <Badge className="mt-2 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                      {user?.loyaltyPoints} Loyalty Points
                    </Badge>
                  </div>
                </div>

                <Separator />

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input defaultValue={user?.name || ''} />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input defaultValue={user?.email || ''} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input defaultValue={user?.phone || ''} />
                  </div>
                </div>

                <Button className="bg-amber-600 hover:bg-amber-700">Save Changes</Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Addresses Tab */}
          <TabsContent value="addresses">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>My Addresses</CardTitle>
                <Button size="sm" className="bg-amber-600 hover:bg-amber-700 gap-2">
                  <Plus className="h-4 w-4" /> Add Address
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-2 border-amber-500/50">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge>Home</Badge>
                        <Badge variant="outline">Default</Badge>
                      </div>
                      <p className="font-medium">Rahim Ahmed</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        House 12, Road 5, Dhanmondi<br />
                        Dhaka, Dhaka 1205<br />
                        Bangladesh<br />
                        +880 1712-345678
                      </p>
                      <div className="flex gap-2 mt-3">
                        <Button variant="ghost" size="sm" className="gap-1"><Edit2 className="h-3 w-3" /> Edit</Button>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border-dashed">
                    <CardContent className="p-4 flex items-center justify-center min-h-[180px]">
                      <Button variant="ghost" className="gap-2 text-muted-foreground">
                        <Plus className="h-4 w-4" /> Add New Address
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { title: 'Order Shipped', message: 'Your order #ORD-2024-001 has been shipped!', time: '2 hours ago', type: 'order' },
                    { title: 'Flash Sale Alert!', message: 'Don\'t miss our weekend flash sale - up to 50% off!', time: '1 day ago', type: 'promotion' },
                    { title: 'Payment Confirmed', message: 'Payment for order #ORD-2024-002 has been confirmed.', time: '2 days ago', type: 'order' },
                    { title: 'Welcome to ShopBD!', message: 'Thanks for joining. Use WELCOME10 for 10% off your first order!', time: '1 week ago', type: 'info' },
                  ].map((notif, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        notif.type === 'order' ? 'bg-blue-500' :
                        notif.type === 'promotion' ? 'bg-amber-500' : 'bg-green-500'
                      }`} />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{notif.title}</p>
                        <p className="text-sm text-muted-foreground">{notif.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{notif.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default CustomerDashboard;
