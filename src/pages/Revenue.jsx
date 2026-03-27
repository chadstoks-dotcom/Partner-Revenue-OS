import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, addMonths, differenceInDays } from 'date-fns';
import {
  DollarSign,
  TrendingUp,
  Calendar,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Search,
  Filter
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';

const statusColors = {
  Active: 'bg-emerald-100 text-emerald-700',
  Churned: 'bg-red-100 text-red-700',
  'Pending Renewal': 'bg-amber-100 text-amber-700'
};

export default function Revenue() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: revenue, isLoading } = useQuery({
    queryKey: ['revenue'],
    queryFn: () => base44.entities.Revenue.list('-created_date'),
    initialData: []
  });

  const filteredRevenue = revenue.filter(r => {
    const matchesSearch = r.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.partner_name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate metrics
  const totalARR = revenue.reduce((sum, r) => sum + (r.arr || 0), 0);
  const activeARR = revenue.filter(r => r.status === 'Active').reduce((sum, r) => sum + (r.arr || 0), 0);
  const totalEarnings = revenue.reduce((sum, r) => sum + (r.partner_earnings || 0), 0);
  
  const now = new Date();
  const ninetyDaysFromNow = addMonths(now, 3);
  const upcomingRenewals = revenue.filter(r => {
    if (!r.renewal_date || r.status !== 'Active') return false;
    const renewalDate = new Date(r.renewal_date);
    return renewalDate >= now && renewalDate <= ninetyDaysFromNow;
  });
  const renewalARR = upcomingRenewals.reduce((sum, r) => sum + (r.arr || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Revenue</h1>
        <p className="text-slate-500 text-sm mt-1">Track ARR, partner earnings, and renewals</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Total ARR</p>
                <p className="text-2xl font-bold text-slate-900">${totalARR.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Active ARR</p>
                <p className="text-2xl font-bold text-slate-900">${activeARR.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-violet-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Partner Earnings</p>
                <p className="text-2xl font-bold text-slate-900">${totalEarnings.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <RefreshCw className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Renewal Pipeline (90d)</p>
                <p className="text-2xl font-bold text-slate-900">${renewalARR.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Renewals */}
      {upcomingRenewals.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-amber-800">
              <AlertTriangle className="w-5 h-5" />
              Upcoming Renewals ({upcomingRenewals.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingRenewals.slice(0, 5).map((r) => {
                const daysUntil = differenceInDays(new Date(r.renewal_date), now);
                const urgency = daysUntil <= 30 ? 'urgent' : daysUntil <= 60 ? 'soon' : 'upcoming';
                return (
                  <div key={r.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-amber-200">
                    <div>
                      <p className="font-medium text-slate-900">{r.company_name}</p>
                      <p className="text-sm text-slate-500">${r.arr?.toLocaleString()} ARR</p>
                    </div>
                    <div className="text-right">
                      <Badge className={
                        urgency === 'urgent' ? 'bg-red-100 text-red-700' :
                        urgency === 'soon' ? 'bg-amber-100 text-amber-700' :
                        'bg-blue-100 text-blue-700'
                      }>
                        {daysUntil} days
                      </Badge>
                      <p className="text-xs text-slate-500 mt-1">
                        {format(new Date(r.renewal_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search by company or partner..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Pending Renewal">Pending Renewal</SelectItem>
                <SelectItem value="Churned">Churned</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Revenue Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Company</TableHead>
                <TableHead>ARR</TableHead>
                <TableHead>Partner Split</TableHead>
                <TableHead>Partner Earnings</TableHead>
                <TableHead>Renewal Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRevenue.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                    <DollarSign className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                    <p>No revenue records found</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredRevenue.map((r) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell>
                      <div>
                        <p className="font-medium text-slate-900">{r.company_name}</p>
                        <p className="text-xs text-slate-500">{r.revenue_type || 'New'}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold">${(r.arr || 0).toLocaleString()}</span>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>New: {r.new_license_split || 0}%</p>
                        <p className="text-slate-500">Renewal: {r.renewal_split || 0}%</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold text-emerald-600">
                        ${(r.partner_earnings || 0).toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell>
                      {r.renewal_date ? (
                        <span className="text-sm">{format(new Date(r.renewal_date), 'MMM d, yyyy')}</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[r.status] || statusColors.Active}>
                        {r.status || 'Active'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}