'use client';

import { ArrowLeft, CreditCard, Truck, ShieldCheck, Check } from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { formatPriceShort } from '@/lib/utils-ecommerce';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useUIStore } from '@/stores/ui-store';

export function CheckoutPage() {
  const { items, getSubtotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { navigate } = useUIStore();
  const [step, setStep] = useState<'shipping' | 'payment' | 'review' | 'success'>('shipping');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');

  const [shippingForm, setShippingForm] = useState({
    firstName: user?.name?.split(' ')[0] || '',
    lastName: user?.name?.split(' ').slice(1).join(' ') || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: '',
    city: 'Dhaka',
    state: 'Dhaka',
    zipCode: '1000',
    country: 'Bangladesh',
  });

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [shippingMethod, setShippingMethod] = useState('standard');

  const subtotal = getSubtotal();
  const shippingCost = shippingMethod === 'express' ? 150 : (subtotal > 5000 ? 0 : 80);
  const taxAmount = Math.round(subtotal * 0.05);
  const totalAmount = subtotal - discount + shippingCost + taxAmount;

  useEffect(() => {
    if (items.length === 0 && step !== 'success') {
      navigate('shop');
    }
  }, [items, step, navigate]);

  const handleApplyCoupon = async () => {
    try {
      const res = await fetch('/api/coupons/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      const data = await res.json();
      if (data.isValid) {
        setDiscount(data.discountAmount);
        setCouponMessage(`Coupon applied! You save ${formatPriceShort(data.discountAmount)}`);
        toast.success('Coupon applied successfully!');
      } else {
        setCouponMessage(data.message || 'Invalid coupon code');
        setDiscount(0);
        toast.error('Invalid coupon code');
      }
    } catch {
      setCouponMessage('Failed to verify coupon');
      setDiscount(0);
    }
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    try {
      const userId = user?.id || 'demo-customer-id';
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          items: items.map((item) => ({
            productId: item.productId,
            variationId: item.variationId,
            quantity: item.quantity,
          })),
          shippingAddress: shippingForm,
          billingAddress: shippingForm,
          paymentMethod,
          shippingMethod,
          couponCode: couponCode || undefined,
        }),
      });
      const data = await res.json();
      if (data.order) {
        setOrderNumber(data.order.orderNumber);
        setStep('success');
        await clearCart(userId);
        toast.success('Order placed successfully!');
      } else {
        toast.error(data.error || 'Failed to place order');
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold">Order Placed Successfully!</h2>
            <p className="text-muted-foreground">
              Your order <span className="font-semibold text-foreground">{orderNumber}</span> has been placed.
            </p>
            <p className="text-sm text-muted-foreground">
              You will receive a confirmation email shortly.
            </p>
            <div className="pt-4 space-y-2">
              <Button
                className="w-full bg-amber-600 hover:bg-amber-700"
                onClick={() => navigate('customer')}
              >
                View My Orders
              </Button>
              <Button variant="outline" className="w-full" onClick={() => navigate('home')}>
                Continue Shopping
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate('cart')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Checkout</h1>
            <p className="text-muted-foreground text-sm">Complete your purchase</p>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center gap-2 mb-8">
          {[
            { key: 'shipping', label: 'Shipping', icon: Truck },
            { key: 'payment', label: 'Payment', icon: CreditCard },
            { key: 'review', label: 'Review', icon: ShieldCheck },
          ].map((s, i) => {
            const stepOrder = ['shipping', 'payment', 'review'];
            const currentIndex = stepOrder.indexOf(step);
            const stepIndex = stepOrder.indexOf(s.key);
            const isActive = step === s.key;
            const isCompleted = stepIndex < currentIndex;
            return (
              <div key={s.key} className="flex items-center gap-2 flex-1">
                <div className={`flex items-center gap-2 flex-1 p-3 rounded-lg transition-colors ${
                  isActive ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' :
                  isCompleted ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                  'bg-muted text-muted-foreground'
                }`}>
                  <s.icon className="h-5 w-5" />
                  <span className="font-medium text-sm">{s.label}</span>
                  {isCompleted && <Check className="h-4 w-4 ml-auto" />}
                </div>
                {i < 2 && <div className="w-8 h-0.5 bg-border" />}
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {step === 'shipping' && (
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>First Name</Label>
                      <Input
                        value={shippingForm.firstName}
                        onChange={(e) => setShippingForm({ ...shippingForm, firstName: e.target.value })}
                        placeholder="Enter first name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Last Name</Label>
                      <Input
                        value={shippingForm.lastName}
                        onChange={(e) => setShippingForm({ ...shippingForm, lastName: e.target.value })}
                        placeholder="Enter last name"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        type="email"
                        value={shippingForm.email}
                        onChange={(e) => setShippingForm({ ...shippingForm, email: e.target.value })}
                        placeholder="your@email.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone</Label>
                      <Input
                        value={shippingForm.phone}
                        onChange={(e) => setShippingForm({ ...shippingForm, phone: e.target.value })}
                        placeholder="+880 1XXX-XXXXXX"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Street Address</Label>
                    <Input
                      value={shippingForm.street}
                      onChange={(e) => setShippingForm({ ...shippingForm, street: e.target.value })}
                      placeholder="House #, Road #, Area"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>City</Label>
                      <Input
                        value={shippingForm.city}
                        onChange={(e) => setShippingForm({ ...shippingForm, city: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>State</Label>
                      <Input
                        value={shippingForm.state}
                        onChange={(e) => setShippingForm({ ...shippingForm, state: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>ZIP Code</Label>
                      <Input
                        value={shippingForm.zipCode}
                        onChange={(e) => setShippingForm({ ...shippingForm, zipCode: e.target.value })}
                      />
                    </div>
                  </div>

                  <Separator className="my-4" />
                  <h3 className="font-semibold">Shipping Method</h3>
                  <RadioGroup value={shippingMethod} onValueChange={setShippingMethod}>
                    <div className="flex items-center justify-between p-3 border rounded-lg mb-2">
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="standard" />
                        <div>
                          <p className="font-medium text-sm">Standard Delivery</p>
                          <p className="text-xs text-muted-foreground">3-5 business days</p>
                        </div>
                      </div>
                      <span className="font-semibold text-sm">
                        {subtotal > 5000 ? <span className="text-green-600">Free</span> : formatPriceShort(80)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="express" />
                        <div>
                          <p className="font-medium text-sm">Express Delivery</p>
                          <p className="text-xs text-muted-foreground">1-2 business days</p>
                        </div>
                      </div>
                      <span className="font-semibold text-sm">{formatPriceShort(150)}</span>
                    </div>
                  </RadioGroup>

                  <Button
                    className="w-full bg-amber-600 hover:bg-amber-700 mt-4"
                    onClick={() => setStep('payment')}
                    disabled={!shippingForm.street}
                  >
                    Continue to Payment
                  </Button>
                </CardContent>
              </Card>
            )}

            {step === 'payment' && (
              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="space-y-3">
                      {[
                        { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive' },
                        { value: 'bkash', label: 'bKash', desc: 'Mobile banking payment' },
                        { value: 'nagad', label: 'Nagad', desc: 'Digital financial service' },
                        { value: 'rocket', label: 'Rocket', desc: 'Dutch Bangla mobile banking' },
                        { value: 'stripe', label: 'Credit/Debit Card', desc: 'Visa, Mastercard via Stripe' },
                        { value: 'paypal', label: 'PayPal', desc: 'International payment' },
                      ].map((method) => (
                        <div key={method.value} className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors">
                          <RadioGroupItem value={method.value} />
                          <div className="flex-1">
                            <p className="font-medium">{method.label}</p>
                            <p className="text-xs text-muted-foreground">{method.desc}</p>
                          </div>
                          {method.value === 'cod' && <Badge variant="secondary">Popular</Badge>}
                        </div>
                      ))}
                    </div>
                  </RadioGroup>

                  <div className="flex gap-3 mt-6">
                    <Button variant="outline" onClick={() => setStep('shipping')}>
                      Back
                    </Button>
                    <Button
                      className="flex-1 bg-amber-600 hover:bg-amber-700"
                      onClick={() => setStep('review')}
                    >
                      Review Order
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {step === 'review' && (
              <Card>
                <CardHeader>
                  <CardTitle>Review Your Order</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase">Shipping To</h4>
                    <p className="text-sm">
                      {shippingForm.firstName} {shippingForm.lastName}<br />
                      {shippingForm.street}<br />
                      {shippingForm.city}, {shippingForm.state} {shippingForm.zipCode}<br />
                      {shippingForm.phone}
                    </p>
                  </div>
                  <Separator />
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase">Payment Method</h4>
                    <p className="text-sm capitalize">{paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod}</p>
                  </div>
                  <Separator />
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-muted-foreground uppercase">Order Items</h4>
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0 relative">
                          <Image
                            src={item.product.mainImage || '/placeholder.png'}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">{item.product.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <span className="text-sm font-semibold">
                          {formatPriceShort((item.variation?.price || item.product.price) * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-3 mt-6">
                    <Button variant="outline" onClick={() => setStep('payment')}>
                      Back
                    </Button>
                    <Button
                      className="flex-1 bg-green-600 hover:bg-green-700"
                      onClick={handlePlaceOrder}
                      disabled={isProcessing}
                    >
                      {isProcessing ? 'Processing...' : `Place Order • ${formatPriceShort(totalAmount)}`}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-lg">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground line-clamp-1 flex-1 mr-2">
                        {item.product.name} × {item.quantity}
                      </span>
                      <span>{formatPriceShort((item.variation?.price || item.product.price) * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Coupon */}
                <div className="space-y-2">
                  <Label className="text-sm">Coupon Code</Label>
                  <div className="flex gap-2">
                    <Input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Enter code"
                      className="text-sm"
                    />
                    <Button variant="outline" size="sm" onClick={handleApplyCoupon} disabled={!couponCode}>
                      Apply
                    </Button>
                  </div>
                  {couponMessage && (
                    <p className={`text-xs ${discount > 0 ? 'text-green-600' : 'text-destructive'}`}>
                      {couponMessage}
                    </p>
                  )}
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPriceShort(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-{formatPriceShort(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{shippingCost === 0 ? <span className="text-green-600">Free</span> : formatPriceShort(shippingCost)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax (5%)</span>
                    <span>{formatPriceShort(taxAmount)}</span>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{formatPriceShort(totalAmount)}</span>
                </div>

                <div className="pt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                  <span>Your payment information is secure</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
