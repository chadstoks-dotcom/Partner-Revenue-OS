import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  TrendingUp,
  Users,
  Handshake,
  DollarSign,
  RefreshCw,
  Award,
  Target,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line
} from 'recharts';

const COLORS = ['#005DAA', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export default function Performance() {
  const { data: leads } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list(),
    initialData: []
  });

  const { data: deals } = useQuery({
    queryKey: ['deals'],
    queryFn: () => base44.entities.Deal.list(),
    initialData: []
  });

  const { data: revenue } = useQuery({
    queryKey: ['revenue'],
    queryFn: () => base44.entities.Revenue.list(),
    initialData: []
  });

  const { data: certifications } = useQuery({
    queryKey: ['certifications'],
    queryFn: () => base44.entities.Certification.list(),
    initialData: []
  });

  // Calculate metrics
  const leadsSubmitted = leads.length;
  const leadsAccepted = leads.filter(l => l.status === 'Accepted' || l.status === 'Converted').length;
  const acceptRate = leadsSubmitted > 0 ? Math.round((leadsAccepted / leadsSubmitted) * 100) : 0;

  const totalDeals = deals.length;
  const wonDeals = deals.filter(d => d.stage === 'Closed Won').length;
  const closeRate = totalDeals > 0 ? Math.round((wonDeals / totalDeals) * 100) : 0;

  const totalARR = revenue.reduce((sum, r) => sum + (r.arr || 0), 0);
  const activeARR = revenue.filter(r => r.status === 'Active').reduce((sum, r) => sum + (r.arr || 0), 0);
  const renewalHealth = totalARR > 0 ? Math.round((activeARR / totalARR) * 100) : 100;

  const completedCerts = certifications.filter(c => c.status === 'Completed').length;
  const totalCerts = certifications.length || 1;
  const certScore = Math.round((completedCerts / totalCerts) * 100);

  // Charts data
  const leadsByStatus = Object.entries(
    leads.reduce((acc, l) => {
      acc[l.status || 'New'] = (acc[l.status || 'New'] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const dealsByStage = Object.entries(
    deals.reduce((acc, d) => {
      acc[d.stage || 'Registered'] = (acc[d.stage || 'Registered'] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const revenueByMonth = revenue.reduce((acc, r) => {
    const month = r.created_date ? new Date(r.created_date).toLocaleDateString('en-US', { month: 'short' }) : 'Unknown';
    acc[month] = (acc[month] || 0) + (r.arr || 0);
    return acc;
  }, {});
  const monthlyRevenue = Object.entries(revenueByMonth).map(([name, value]) => ({ name, value }));

  const metrics = [
    {
      title: 'Leads Submitted',
      value: leadsSubmitted,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      change: '+12%',
      positive: true
    },
    {
      title: 'Lead Accept Rate',
      value: `${acceptRate}%`,
      icon: Target,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
      change: '+5%',
      positive: true
    },
    {
      title: 'Close Rate',
      value: `${closeRate}%`,
      icon: Handshake,
      color: 'text-violet-600',
      bgColor: 'bg-violet-100',
      change: '-2%',
      positive: false
    },
    {
      title: 'ARR Generated',
      value: `$${totalARR.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
      change: '+18%',
      positive: true
    },
    {
      title: 'Renewal Health',
      value: `${renewalHealth}%`,
      icon: RefreshCw,
      color: 'text-rose-600',
      bgColor: 'bg-rose-100',
      change: '+3%',
      positive: true
    },
    {
      title: 'Certification Score',
      value: `${certScore}%`,
      icon: Award,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-100',
      change: '+10%',
      positive: true
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Performance</h1>
        <p className="text-slate-500 text-sm mt-1">Track your partner metrics and KPIs</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.title}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 rounded-xl ${metric.bgColor} flex items-center justify-center`}>
                  <metric.icon className={`w-6 h-6 ${metric.color}`} />
                </div>
                <div className={`flex items-center gap-1 text-sm ${metric.positive ? 'text-emerald-600' : 'text-red-500'}`}>
                  {metric.positive ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                  {metric.change}
                </div>
              </div>
              <p className="text-3xl font-bold text-slate-900 mt-4">{metric.value}</p>
              <p className="text-sm text-slate-500 mt-1">{metric.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads by Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Leads by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leadsByStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {leadsByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Deals by Stage */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Deal Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dealsByStage}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#005DAA" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* ARR Trend */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                  <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'ARR']} />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#005DAA" 
                    strokeWidth={3}
                    dot={{ fill: '#005DAA', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Goals Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quarterly Goals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">ARR Target</span>
              <span className="text-sm text-slate-500">${totalARR.toLocaleString()} / $500,000</span>
            </div>
            <Progress value={Math.min((totalARR / 500000) * 100, 100)} className="h-3" />
          </div>
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">Deals Closed</span>
              <span className="text-sm text-slate-500">{wonDeals} / 20</span>
            </div>
            <Progress value={Math.min((wonDeals / 20) * 100, 100)} className="h-3" />
          </div>
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">Certifications</span>
              <span className="text-sm text-slate-500">{completedCerts} / {totalCerts}</span>
            </div>
            <Progress value={certScore} className="h-3" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}