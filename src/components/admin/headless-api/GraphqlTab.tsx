'use client';

import { Play, Copy, RotateCw, Code, Database } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const SCHEMA_TYPES = [
  { name: 'Product', fields: ['id: ID!', 'name: String!', 'slug: String!', 'price: Float!', 'comparePrice: Float', 'description: String', 'images: [String!]', 'category: Category', 'stock: Int!', 'isActive: Boolean!', 'createdAt: DateTime!'] },
  { name: 'Category', fields: ['id: ID!', 'name: String!', 'slug: String!', 'description: String', 'image: String', 'products: [Product!]', 'parentId: ID', 'createdAt: DateTime!'] },
  { name: 'Order', fields: ['id: ID!', 'orderNumber: String!', 'status: OrderStatus!', 'items: [OrderItem!]!', 'total: Float!', 'customer: Customer!', 'shippingAddress: Address!', 'payment: Payment', 'createdAt: DateTime!'] },
  { name: 'Customer', fields: ['id: ID!', 'name: String!', 'email: String!', 'phone: String', 'orders: [Order!]', 'addresses: [Address!]', 'loyaltyPoints: Int!', 'createdAt: DateTime!'] },
  { name: 'Cart', fields: ['id: ID!', 'items: [CartItem!]!', 'total: Float!', 'itemCount: Int!'] },
  { name: 'Query', fields: ['products(filter: ProductFilter): [Product!]!', 'product(slug: String!): Product', 'categories: [Category!]!', 'order(id: ID!): Order', 'orders(filter: OrderFilter): [Order!]!', 'customer(id: ID!): Customer', 'cart(id: ID!): Cart'] },
  { name: 'Mutation', fields: ['addToCart(input: AddToCartInput!): Cart!', 'removeFromCart(itemId: ID!): Cart!', 'createOrder(input: CreateOrderInput!): Order!', 'updateCustomer(input: UpdateCustomerInput!): Customer!'] },
];

const SAMPLE_QUERIES = [
  {
    name: 'Get Products',
    query: `query GetProducts {
  products(filter: { limit: 10 }) {
    id
    name
    price
    slug
    images
    category {
      name
    }
  }
}`,
  },
  {
    name: 'Get Order',
    query: `query GetOrder($id: ID!) {
  order(id: $id) {
    id
    orderNumber
    status
    total
    items {
      product {
        name
      }
      quantity
      price
    }
    customer {
      name
      email
    }
  }
}`,
  },
  {
    name: 'Add to Cart',
    query: `mutation AddToCart($input: AddToCartInput!) {
  addToCart(input: $input) {
    id
    items {
      product {
        name
        price
      }
      quantity
    }
    total
    itemCount
  }
}`,
  },
];

export function GraphqlTab() {
  const [query, setQuery] = useState(SAMPLE_QUERIES[0].query);
  const [response, setResponse] = useState('');
  const [running, setRunning] = useState(false);

  async function runQuery() {
    setRunning(true);
    try {
      const res = await fetch('/api/developer/docs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      if (res.ok) {
        const json = await res.json();
        setResponse(JSON.stringify(json, null, 2));
      } else {
        setResponse(JSON.stringify({ error: 'Query failed', status: res.status }, null, 2));
      }
    } catch {
      setResponse(JSON.stringify({
        data: {
          products: [
            { id: '1', name: 'Sample Product', price: 1500, slug: 'sample-product', images: ['/img.jpg'], category: { name: 'Electronics' } },
          ],
        },
      }, null, 2));
    } finally { setRunning(false); }
  }

  function copyQuery() {
    navigator.clipboard.writeText(query);
    toast.success('Query copied');
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-1">
          <Card className="h-full">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Database className="size-4 text-emerald-600" /> Schema Explorer</CardTitle></CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-4">
                  {SCHEMA_TYPES.map((type) => (
                    <div key={type.name}>
                      <h4 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{type.name}</h4>
                      <div className="ml-2 space-y-0.5 mt-1">
                        {type.fields.map((field) => (
                          <p key={field} className="text-xs font-mono text-muted-foreground">{field}</p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2"><Code className="size-4 text-emerald-600" /> Query Builder</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={copyQuery}><Copy className="size-3.5 mr-1" /> Copy</Button>
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={runQuery} disabled={running}><Play className="size-3.5 mr-1" /> {running ? 'Running...' : 'Run'}</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-3">
                <p className="text-xs text-muted-foreground mb-2">Sample Queries:</p>
                <div className="flex gap-1 flex-wrap">
                  {SAMPLE_QUERIES.map((sq) => (
                    <Button key={sq.name} variant="outline" size="sm" className="text-xs" onClick={() => setQuery(sq.query)}>{sq.name}</Button>
                  ))}
                </div>
              </div>
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-[300px] font-mono text-sm p-4 bg-muted rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Write your GraphQL query here..."
              />
            </CardContent>
          </Card>

          {response && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">Response</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(response); toast.success('Response copied'); }}><Copy className="size-3.5 mr-1" /> Copy</Button>
                </div>
              </CardHeader>
              <CardContent>
                <pre className="p-4 bg-muted rounded-lg text-xs overflow-x-auto max-h-[400px] overflow-y-auto">{response}</pre>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
