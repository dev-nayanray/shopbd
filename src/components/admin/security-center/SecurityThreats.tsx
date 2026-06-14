'use client';

import { Search, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface ThreatEvent {
  id: string;
  type: string;
  sourceIp: string;
  target: string;
  severity: string;
  status: string;
  timestamp: string;
}

const SEVERITY_COLORS: Record<string, string> = {
  low: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export function SecurityThreats() {
  const [threats, setThreats] = useState<ThreatEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/security-events');
      if (res.ok) {
        const json = await res.json();
        setThreats(json.events || json.data || []);
      }
    } catch { /* use demo data */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchData();
    // Add demo threats if empty
    setThreats((prev) => prev.length === 0 ? [
      { id: '1', type: 'Brute Force', sourceIp: '192.168.1.100', target: 'Admin Panel', severity: 'high', status: 'active', timestamp: new Date().toISOString() },
      { id: '2', type: 'SQL Injection', sourceIp: '10.0.0.55', target: 'API Gateway', severity: 'critical', status: 'active', timestamp: new Date(Date.now() - 3600000).toISOString() },
      { id: '3', type: 'XSS Attack', sourceIp: '172.16.0.23', target: 'User Auth', severity: 'medium', status: 'mitigated', timestamp: new Date(Date.now() - 7200000).toISOString() },
      { id: '4', type: 'DDoS', sourceIp: 'Multiple', target: 'Payment Service', severity: 'high', status: 'active', timestamp: new Date(Date.now() - 10800000).toISOString() },
      { id: '5', type: 'Phishing', sourceIp: '203.0.113.42', target: 'Email Service', severity: 'low', status: 'dismissed', timestamp: new Date(Date.now() - 14400000).toISOString() },
    ] : prev);
  }, [fetchData]);

  const filtered = threats.filter((t) => {
    const matchSearch = t.type.toLowerCase().includes(search.toLowerCase()) || t.target.toLowerCase().includes(search.toLowerCase()) || t.sourceIp.includes(search);
    const matchSeverity = severityFilter === 'all' || t.severity === severityFilter;
    return matchSearch && matchSeverity;
  });

  const handleAction = (id: string, action: string) => {
    setThreats((prev) => prev.map((t) => t.id === id ? { ...t, status: action } : t));
    toast.success(`Threat ${action}`);
  };

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input placeholder="Search threats..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-32 h-9"><SelectValue placeholder="Severity" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Source IP</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Time</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={`size-4 ${t.severity === 'critical' ? 'text-red-500' : t.severity === 'high' ? 'text-orange-500' : 'text-amber-500'}`} />
                    {t.type}
                  </div>
                </TableCell>
                <TableCell className="font-mono text-sm">{t.sourceIp}</TableCell>
                <TableCell>{t.target}</TableCell>
                <TableCell><Badge className={SEVERITY_COLORS[t.severity] || ''}>{t.severity}</Badge></TableCell>
                <TableCell>
                  <Badge variant="outline" className={t.status === 'active' ? 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-300' : t.status === 'mitigated' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300' : 'bg-gray-50 text-gray-700'}>
                    {t.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{new Date(t.timestamp).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  {t.status === 'active' && (
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => handleAction(t.id, 'mitigated')}><CheckCircle2 className="size-3.5 text-emerald-500" /></Button>
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => handleAction(t.id, 'dismissed')}><XCircle className="size-3.5 text-gray-500" /></Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No threats found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
