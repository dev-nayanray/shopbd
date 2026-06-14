'use client';

import { FileSpreadsheet, Import, Upload, CheckCircle2, AlertTriangle } from 'lucide-react';
import React, { useState, useRef } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface ImportJob {
  id: string; type: string; source: string; status: 'idle' | 'uploading' | 'mapping' | 'previewing' | 'importing' | 'completed' | 'failed';
  total: number; imported: number; errors: number; time: string;
}

const MOCK_CSV_PREVIEW = [
  { name: 'Cotton T-Shirt', sku: 'TS-001', price: '450', category: 'Fashion', stock: '120' },
  { name: 'Wireless Earbuds', sku: 'WE-002', price: '1200', category: 'Electronics', stock: '85' },
  { name: 'Organic Honey', sku: 'OH-003', price: '350', category: 'Grocery', stock: '200' },
];

const FIELD_MAP = ['name', 'sku', 'price', 'category', 'stock'];

export function ImportCenter() {
  const [jobs, setJobs] = useState<ImportJob[]>(MOCK_JOBS);
  const [importType, setImportType] = useState('products');
  const [stage, setStage] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleUpload() {
    setUploading(true);
    setTimeout(() => {
      setStage('mapping');
      setUploading(false);
      toast.success('File uploaded, configure field mapping');
    }, 1500);
  }

  async function startImport() {
    toast.success('Import started');
    setJobs(prev => [{ id: String(Date.now()), type: importType, source: 'CSV Upload', status: 'importing', total: 150, imported: 0, errors: 0, time: 'Just now' }, ...prev]);
    setStage('upload');
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <Select value={importType} onValueChange={setImportType}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="products">Products</SelectItem><SelectItem value="customers">Customers</SelectItem><SelectItem value="orders">Orders</SelectItem></SelectContent>
        </Select>
      </div>

      {stage === 'upload' && (
        <Card>
          <CardContent className="p-6">
            <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-emerald-500 transition-colors cursor-pointer" onClick={() => fileRef.current?.click()}>
              <Upload className="size-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium">Upload CSV file</p>
              <p className="text-xs text-muted-foreground mt-1">Drag & drop or click to browse</p>
              <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleUpload} />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {['Shopify', 'WooCommerce', 'Magento'].map(platform => (
                <button key={platform} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors text-left">
                  <Import className="size-5 text-emerald-500" />
                  <div><p className="text-sm font-medium">Import from {platform}</p><p className="text-xs text-muted-foreground">Connect and sync data</p></div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {stage === 'mapping' && (
        <Card>
          <CardHeader><CardTitle className="text-base">Field Mapping</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {FIELD_MAP.map((field, i) => (
              <div key={field} className="flex items-center gap-3">
                <span className="text-sm w-32 truncate font-medium">{field}</span>
                <span className="text-muted-foreground">→</span>
                <Select defaultValue={field}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent>{FIELD_MAP.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent></Select>
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setStage('upload')}>Back</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setStage('preview')}>Preview</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {stage === 'preview' && (
        <Card>
          <CardHeader><CardTitle className="text-base">Preview ({MOCK_CSV_PREVIEW.length} rows)</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="overflow-x-auto"><Table><TableHeader><TableRow>{FIELD_MAP.map(f => <TableHead key={f} className="capitalize">{f}</TableHead>)}</TableRow></TableHeader>
              <TableBody>{MOCK_CSV_PREVIEW.map((row, i) => <TableRow key={i}>{FIELD_MAP.map(f => <TableCell key={f} className="text-sm">{row[f as keyof typeof row]}</TableCell>)}</TableRow>)}</TableBody>
            </Table></div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setStage('mapping')}>Back</Button>
              <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={startImport}>Start Import</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Import History</CardTitle></CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Type</TableHead><TableHead>Source</TableHead><TableHead>Status</TableHead><TableHead>Progress</TableHead><TableHead>Errors</TableHead><TableHead>Time</TableHead></TableRow></TableHeader>
            <TableBody>
              {jobs.map(job => (
                <TableRow key={job.id}>
                  <TableCell className="capitalize font-medium">{job.type}</TableCell>
                  <TableCell className="text-sm">{job.source}</TableCell>
                  <TableCell><Badge className={job.status === 'completed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : job.status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}>{job.status}</Badge></TableCell>
                  <TableCell><div className="flex items-center gap-2"><Progress value={(job.imported / Math.max(job.total, 1)) * 100} className="w-20 h-2 [&>div]:bg-emerald-500" /><span className="text-xs">{job.imported}/{job.total}</span></div></TableCell>
                  <TableCell className="text-sm">{job.errors > 0 ? <span className="text-red-500">{job.errors}</span> : '0'}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{job.time}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

const MOCK_JOBS: ImportJob[] = [
  { id: '1', type: 'products', source: 'CSV Upload', status: 'completed', total: 250, imported: 248, errors: 2, time: '2 hours ago' },
  { id: '2', type: 'customers', source: 'Shopify', status: 'completed', total: 180, imported: 180, errors: 0, time: '1 day ago' },
  { id: '3', type: 'orders', source: 'WooCommerce', status: 'failed', total: 95, imported: 42, errors: 53, time: '3 days ago' },
];

export default ImportCenter;
