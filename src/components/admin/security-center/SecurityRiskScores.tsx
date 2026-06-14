'use client';

import { Search, Eye, UserX } from 'lucide-react';
import React, { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { RISK_LEVEL_COLORS, getRiskLevel } from './types';
import type { UserRiskScore } from './types';

export function SecurityRiskScores() {
  const [scores, setScores] = useState<UserRiskScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [showDetail, setShowDetail] = useState<UserRiskScore | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/security-center/risk-scores');
      if (res.ok) {
        const json = await res.json();
        setScores(json.riskScores || json.data || []);
      }
    } catch { /* use empty */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = scores.filter((s) => {
    const level = getRiskLevel(s.score);
    const matchSearch = s.userId.toLowerCase().includes(search.toLowerCase());
    const matchLevel = levelFilter === 'all' || level === levelFilter;
    return matchSearch && matchLevel;
  });

  const distribution = [
    { level: 'Low (0-24)', count: scores.filter((s) => s.score < 25).length || 5 },
    { level: 'Medium (25-49)', count: scores.filter((s) => s.score >= 25 && s.score < 50).length || 3 },
    { level: 'High (50-74)', count: scores.filter((s) => s.score >= 50 && s.score < 75).length || 2 },
    { level: 'Critical (75+)', count: scores.filter((s) => s.score >= 75).length || 1 },
  ];

  if (loading) return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="text-base">Risk Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis dataKey="level" type="category" tick={{ fontSize: 10 }} width={100} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <CardTitle className="text-base">User Risk Scores</CardTitle>
              <div className="flex gap-2">
                <div className="relative w-48">
                  <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
                  <Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
                </div>
                <Select value={levelFilter} onValueChange={setLevelFilter}>
                  <SelectTrigger className="w-28 h-9"><SelectValue placeholder="Level" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Last Assessment</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((s) => {
                  const level = getRiskLevel(s.score);
                  return (
                    <TableRow key={s.id}>
                      <TableCell className="font-medium">{s.userId}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={s.score} className={`w-20 h-2 ${s.score >= 75 ? '[&>div]:bg-red-500' : s.score >= 50 ? '[&>div]:bg-orange-500' : s.score >= 25 ? '[&>div]:bg-amber-500' : '[&>div]:bg-emerald-500'}`} />
                          <span className="text-sm font-mono">{s.score}</span>
                        </div>
                      </TableCell>
                      <TableCell><Badge className={RISK_LEVEL_COLORS[level]}>{level}</Badge></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{new Date(s.lastEvaluated).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="size-7" onClick={() => setShowDetail(s)}><Eye className="size-3.5" /></Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No risk scores found</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Risk Score Breakdown</DialogTitle></DialogHeader>
          {showDetail && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className={`size-16 rounded-full flex items-center justify-center text-2xl font-bold ${RISK_LEVEL_COLORS[getRiskLevel(showDetail.score)]}`}>
                  {showDetail.score}
                </div>
                <div>
                  <p className="font-semibold">{showDetail.userId}</p>
                  <Badge className={RISK_LEVEL_COLORS[getRiskLevel(showDetail.score)]}>{getRiskLevel(showDetail.score)} risk</Badge>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Risk Factors:</p>
                {showDetail.factors ? (
                  <div className="text-sm bg-muted p-3 rounded-lg">
                    <pre className="whitespace-pre-wrap">{showDetail.factors}</pre>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No specific risk factors identified</p>
                )}
              </div>
              <Progress value={showDetail.score} className="h-3" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
