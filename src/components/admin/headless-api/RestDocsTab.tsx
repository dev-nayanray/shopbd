'use client';

import { Code, Copy, Lock, ChevronDown, ChevronRight, BookOpen } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface ApiEndpoint {
  method: string;
  path: string;
  description: string;
  auth: boolean;
  requestExample?: string;
  responseExample?: string;
}

const API_ENDPOINTS: ApiEndpoint[] = [
  { method: 'GET', path: '/api/products', description: 'List all products with pagination and filters', auth: false, requestExample: 'GET /api/products?page=1&limit=20&category=electronics', responseExample: '{\n  "data": [...],\n  "pagination": { "total": 150, "page": 1, "limit": 20 }\n}' },
  { method: 'GET', path: '/api/products/:slug', description: 'Get a single product by slug', auth: false, responseExample: '{\n  "id": "...",\n  "name": "Product Name",\n  "price": 1500,\n  "currency": "BDT"\n}' },
  { method: 'POST', path: '/api/products', description: 'Create a new product', auth: true, requestExample: '{\n  "name": "New Product",\n  "price": 1500,\n  "categoryId": "..."\n}', responseExample: '{ "id": "...", "name": "New Product", ... }' },
  { method: 'PUT', path: '/api/products/:id', description: 'Update a product', auth: true, requestExample: '{ "price": 1800 }', responseExample: '{ "id": "...", "price": 1800, ... }' },
  { method: 'DELETE', path: '/api/products/:id', description: 'Delete a product', auth: true, responseExample: '{ "success": true }' },
  { method: 'GET', path: '/api/categories', description: 'List all categories', auth: false, responseExample: '{ "data": [...] }' },
  { method: 'GET', path: '/api/orders', description: 'List all orders', auth: true, responseExample: '{ "data": [...], "pagination": {...} }' },
  { method: 'GET', path: '/api/orders/:id', description: 'Get order details', auth: true, responseExample: '{ "id": "...", "status": "processing", ... }' },
  { method: 'POST', path: '/api/orders', description: 'Create a new order', auth: true, requestExample: '{\n  "items": [...],\n  "shippingAddress": {...}\n}', responseExample: '{ "orderId": "...", "status": "pending" }' },
  { method: 'POST', path: '/api/cart', description: 'Add item to cart', auth: false, requestExample: '{ "productId": "...", "quantity": 2 }', responseExample: '{ "cartId": "...", "items": [...] }' },
  { method: 'GET', path: '/api/customers', description: 'List customers', auth: true, responseExample: '{ "data": [...] }' },
  { method: 'POST', path: '/api/payments/create', description: 'Create a payment', auth: true, requestExample: '{ "orderId": "...", "method": "sslcommerz" }', responseExample: '{ "paymentUrl": "https://...", "transactionId": "..." }' },
];

const METHOD_COLORS: Record<string, string> = {
  GET: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  POST: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  PUT: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  DELETE: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  PATCH: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
};

export function RestDocsTab() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  }

  const filtered = filter === 'all' ? API_ENDPOINTS : API_ENDPOINTS.filter((e) => e.method === filter);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="size-5 text-emerald-600" />
          <h3 className="text-lg font-semibold">REST API Documentation</h3>
        </div>
        <div className="flex gap-1">
          {['all', 'GET', 'POST', 'PUT', 'DELETE'].map((m) => (
            <Button key={m} variant={filter === m ? 'default' : 'outline'} size="sm" className={filter === m ? 'bg-emerald-600 hover:bg-emerald-700' : ''} onClick={() => setFilter(m)}>
              {m === 'all' ? 'All' : m}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-2">
          {filtered.map((endpoint) => (
            <Card key={endpoint.path + endpoint.method} className="overflow-hidden">
              <div
                className="flex items-center gap-3 p-4 cursor-pointer hover:bg-muted/50"
                onClick={() => setExpanded(expanded === endpoint.path + endpoint.method ? null : endpoint.path + endpoint.method)}
              >
                <Badge className={`${METHOD_COLORS[endpoint.method]} font-mono text-xs`}>{endpoint.method}</Badge>
                <code className="text-sm font-mono flex-1">{endpoint.path}</code>
                {endpoint.auth && <Lock className="size-3.5 text-amber-500" />}
                {expanded === endpoint.path + endpoint.method ? <ChevronDown className="size-4 text-muted-foreground" /> : <ChevronRight className="size-4 text-muted-foreground" />}
              </div>
              {expanded === endpoint.path + endpoint.method && (
                <CardContent className="border-t pt-4">
                  <p className="text-sm text-muted-foreground mb-4">{endpoint.description}</p>
                  {endpoint.auth && (
                    <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg">
                      <p className="text-xs text-amber-700 dark:text-amber-400 flex items-center gap-1"><Lock className="size-3" /> Requires API Key in Authorization header</p>
                    </div>
                  )}
                  {endpoint.requestExample && (
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-muted-foreground">Request</span>
                        <Button variant="ghost" size="icon" className="size-6" onClick={() => copyToClipboard(endpoint.requestExample!)}><Copy className="size-3" /></Button>
                      </div>
                      <pre className="p-3 bg-muted rounded-lg text-xs overflow-x-auto">{endpoint.requestExample}</pre>
                    </div>
                  )}
                  {endpoint.responseExample && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-muted-foreground">Response</span>
                        <Button variant="ghost" size="icon" className="size-6" onClick={() => copyToClipboard(endpoint.responseExample!)}><Copy className="size-3" /></Button>
                      </div>
                      <pre className="p-3 bg-muted rounded-lg text-xs overflow-x-auto">{endpoint.responseExample}</pre>
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Lock className="size-4 text-amber-500" /> Authentication</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3">All authenticated endpoints require an API key passed via the Authorization header.</p>
              <div className="p-3 bg-muted rounded-lg">
                <code className="text-xs">Authorization: Bearer sk_live_...</code>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Code className="size-4 text-emerald-600" /> SDK Downloads</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { name: 'JavaScript / Node.js', command: 'npm install @shopbd/sdk' },
                  { name: 'Python', command: 'pip install shopbd-sdk' },
                  { name: 'PHP', command: 'composer require shopbd/sdk' },
                ].map((sdk) => (
                  <div key={sdk.name} className="p-3 border rounded-lg">
                    <p className="text-sm font-medium">{sdk.name}</p>
                    <code className="text-xs text-muted-foreground">{sdk.command}</code>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Base URL</CardTitle></CardHeader>
            <CardContent>
              <code className="text-sm font-mono bg-muted p-2 rounded block">https://api.shopbd.com/v1</code>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
