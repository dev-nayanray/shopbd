'use client';

import { Package, RefreshCw } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { SupplierProduct } from './types';

export function Products() {
  const [products, setProducts] = useState<SupplierProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/scm/supplier-products?limit=100');
      const data = await res.json();
      setProducts(data.products || data.data || []);
    } catch { toast.error('Failed to fetch products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Supplier-Product Catalog</h3>
        <Button variant="outline" size="sm" onClick={fetchProducts}><RefreshCw className="mr-1 size-3.5" />Refresh</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Products', value: products.length, color: 'text-emerald-600' },
          { label: 'Preferred', value: products.filter(p => p.isPreferred).length, color: 'text-amber-600' },
          { label: 'Avg Cost', value: `৳${products.length ? (products.reduce((s, p) => s + p.costPrice, 0) / products.length).toFixed(0) : 0}`, color: 'text-blue-600' },
          { label: 'Avg MOQ', value: products.length ? Math.round(products.reduce((s, p) => s + p.minOrderQty, 0) / products.length) : 0, color: 'text-purple-600' },
        ].map(s => <Card key={s.label}><CardContent className="p-4"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></CardContent></Card>)}
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Product Catalog</CardTitle></CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="max-h-96">
            {loading ? <div className="p-4 space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
            : products.length === 0 ? <div className="p-8 text-center text-muted-foreground"><Package className="mx-auto mb-2 size-8 opacity-50" /><p>No supplier products found</p></div>
            : (
              <Table>
                <TableHeader><TableRow><TableHead>Supplier</TableHead><TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead>Cost</TableHead><TableHead>MOQ</TableHead><TableHead>Lead Time</TableHead><TableHead>Preferred</TableHead></TableRow></TableHeader>
                <TableBody>
                  {products.map(p => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-xs">{p.supplierId.substring(0, 8)}</TableCell>
                      <TableCell className="font-mono text-xs">{p.productId.substring(0, 8)}</TableCell>
                      <TableCell className="text-sm">{p.supplierSku || '-'}</TableCell>
                      <TableCell className="text-sm font-medium">৳{p.costPrice.toFixed(2)}</TableCell>
                      <TableCell className="text-sm">{p.minOrderQty}</TableCell>
                      <TableCell className="text-sm">{p.leadTimeDays ? `${p.leadTimeDays}d` : '-'}</TableCell>
                      <TableCell>{p.isPreferred ? <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">Preferred</Badge> : <Badge variant="secondary">Standard</Badge>}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
