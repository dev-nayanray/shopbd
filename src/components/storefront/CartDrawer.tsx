'use client';

import { useCartStore } from '@/stores/cart-store';
import { useUIStore } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { formatPriceShort, getDiscountPercent } from '@/lib/utils-ecommerce';
import { X, Plus, Minus, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, getSubtotal, getItemCount } = useCartStore();
  const { navigate } = useUIStore();
  const { user } = useAuthStore();
  const userId = user?.id || 'demo-customer-id';

  const subtotal = getSubtotal();
  const shipping = subtotal > 5000 ? 0 : 80;
  const total = subtotal + shipping;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && closeCart()}>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Shopping Cart
            <Badge variant="secondary" className="ml-auto">
              {getItemCount()} items
            </Badge>
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 p-6">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
              <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg">Your cart is empty</h3>
            <p className="text-muted-foreground text-center text-sm">
              Looks like you haven&apos;t added anything to your cart yet.
            </p>
            <Button
              onClick={() => {
                closeCart();
                navigate('shop');
              }}
              className="bg-amber-600 hover:bg-amber-700"
            >
              Start Shopping
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 -mx-6 px-6">
              <div className="space-y-4 py-4">
                {items.map((item) => {
                  const price = item.variation?.price || item.product.price;
                  const comparePrice = item.variation?.comparePrice || item.product.comparePrice;
                  const discount = getDiscountPercent(price, comparePrice || 0);
                  const image = item.product.mainImage || (Array.isArray(item.product.images) ? item.product.images[0] : '/placeholder.png');

                  return (
                    <div key={item.id} className="flex gap-4 py-3">
                      <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                        <Image
                          src={image}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                        {discount > 0 && (
                          <Badge className="absolute top-1 left-1 text-[10px] px-1 py-0 bg-red-500 text-white">
                            -{discount}%
                          </Badge>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm line-clamp-2">{item.product.name}</h4>
                        {item.variation && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {Object.values(item.variation.attributes || {}).join(' / ')}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-semibold text-sm">{formatPriceShort(price)}</span>
                          {comparePrice && comparePrice > price && (
                            <span className="text-xs text-muted-foreground line-through">
                              {formatPriceShort(comparePrice)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center border rounded-md">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => useCartStore.getState().updateQuantity(userId, item.id, Math.max(1, item.quantity - 1))}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => useCartStore.getState().updateQuantity(userId, item.id, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive ml-auto"
                            onClick={() => removeItem(userId, item.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            <div className="border-t pt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPriceShort(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span>{shipping === 0 ? <span className="text-green-600">Free</span> : formatPriceShort(shipping)}</span>
              </div>
              {shipping > 0 && (
                <p className="text-xs text-muted-foreground">
                  Add {formatPriceShort(5000 - subtotal)} more for free shipping
                </p>
              )}
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{formatPriceShort(total)}</span>
              </div>
              <Button
                className="w-full bg-amber-600 hover:bg-amber-700 text-white h-11"
                onClick={() => {
                  closeCart();
                  navigate('checkout');
                }}
              >
                Proceed to Checkout
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  closeCart();
                  navigate('cart');
                }}
              >
                View Cart
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
