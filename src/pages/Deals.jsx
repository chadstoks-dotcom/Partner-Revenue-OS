import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  Handshake,
  Plus,
  Search,
  Building2,
  DollarSign,
  Calendar,
  Users,
  MoreVertical,
  TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const stageColors = {
  Registered: { bg: 'bg-slate-100', text: 'text-slate-700', progress: 10 },
  Qualified: { bg: 'bg-blue-100', text: 'text-blue-700', progress: 25 },
  'Demo Scheduled': { bg: 'bg-violet-100', text: 'text-violet-700', progress: 40 },
  Proposal: { bg: 'bg-amber-100', text: 'text-amber-700', progress: 60 },
  Negotiation: { bg: 'bg-orange-100', text: 'text-orange-700', progress: 80 },
  'Closed Won': { bg: 'bg-emerald-100', text: 'text-emerald-700', progress: 100 },
  'Closed Lost': { bg: 'bg-red-100', text: 'text-red-700', progress: 0 }
};

const stages = ['Registered', 'Qualified', 'Demo Scheduled', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];

export default function Deals() {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const queryClient = useQueryClient();

  const { data: deals, isLoading } = useQuery({
    queryKey: ['deals'],
    queryFn: () => base44.entities.Deal.list('-created_date'),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Deal.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      setDialogOpen(false);
      setEditingDeal(null);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Deal.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      setDialogOpen(false);
      setEditingDeal(null);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      company_name: formData.get('company_name'),
      contact_name: formData.get('contact_name'),
      contact_email: formData.get('contact_email'),
      use_case: formData.get('use_case'),
      industry_vertical: formData.get('industry_vertical'),
      estimated_users: parseInt(formData.get('estimated_users')) || 0,
      arr_estimate: parseFloat(formData.get('arr_estimate')) || 0,
      stage: formData.get('stage'),
      expected_close_date: formData.get('expected_close_date'),
      notes: formData.get('notes'),
      approval_status: editingDeal?.approval_status || 'Pending'
    };

    if (editingDeal) {
      updateMutation.mutate({ id: editingDeal.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleStageChange = (deal, newStage) => {
    updateMutation.mutate({ id: deal.id, data: { ...deal, stage: newStage } });
  };

  const filteredDeals = deals.filter(deal => {
    const matchesSearch = 
      deal.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      deal.contact_name?.toLowerCase().includes(search.toLowerCase());
    const matchesStage = stageFilter === 'all' || deal.stage === stageFilter;
    return matchesSearch && matchesStage;
  });

  // Pipeline metrics
  const openDeals = deals.filter(d => !['Closed Won', 'Closed Lost'].includes(d.stage));
  const totalPipeline = openDeals.reduce((sum, d) => sum + (d.arr_estimate || 0), 0);
  const wonDeals = deals.filter(d => d.stage === 'Closed Won');
  const totalWon = wonDeals.reduce((sum, d) => sum + (d.arr_estimate || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Deals</h1>
          <p className="text-slate-500 text-sm mt-1">Track and manage your deal pipeline</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#005DAA] hover:bg-[#004A8C] gap-2">
              <Plus className="w-4 h-4" />
              Register Deal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingDeal ? 'Edit Deal' : 'Register New Deal'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Company Name *</Label>
                  <Input name="company_name" defaultValue={editingDeal?.company_name} required />
                </div>
                <div>
                  <Label>Contact Name</Label>
                  <Input name="contact_name" defaultValue={editingDeal?.contact_name} />
                </div>
                <div>
                  <Label>Contact Email</Label>
                  <Input name="contact_email" type="email" defaultValue={editingDeal?.contact_email} />
                </div>
                <div>
                  <Label>Industry Vertical *</Label>
                  <Select name="industry_vertical" defaultValue={editingDeal?.industry_vertical || 'Other'}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {['Construction', 'Healthcare', 'Government', 'Retail', 'Aviation', 'Other'].map(v => (
                        <SelectItem key={v} value={v}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Estimated Users</Label>
                  <Input name="estimated_users" type="number" defaultValue={editingDeal?.estimated_users} />
                </div>
                <div>
                  <Label>ARR Estimate ($)</Label>
                  <Input name="arr_estimate" type="number" defaultValue={editingDeal?.arr_estimate} />
                </div>
                <div>
                  <Label>Stage</Label>
                  <Select name="stage" defaultValue={editingDeal?.stage || 'Registered'}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {stages.map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Expected Close Date</Label>
                  <Input name="expected_close_date" type="date" defaultValue={editingDeal?.expected_close_date} />
                </div>
                <div className="col-span-2">
                  <Label>Use Case *</Label>
                  <Textarea name="use_case" defaultValue={editingDeal?.use_case} rows={2} required />
                </div>
                <div className="col-span-2">
                  <Label>Notes</Label>
                  <Textarea name="notes" defaultValue={editingDeal?.notes} rows={2} />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); setEditingDeal(null); }}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#005DAA] hover:bg-[#004A8C]">
                  {editingDeal ? 'Update' : 'Register'} Deal
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Pipeline Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Handshake className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Open Deals</p>
                <p className="text-2xl font-bold">{openDeals.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Pipeline Value</p>
                <p className="text-2xl font-bold">${totalPipeline.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Won ARR</p>
                <p className="text-2xl font-bold">${totalWon.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search deals..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="All Stages" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stages</SelectItem>
                {stages.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Deal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredDeals.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center text-slate-500">
              <Handshake className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p>No deals found</p>
            </CardContent>
          </Card>
        ) : (
          filteredDeals.map((deal) => {
            const stageInfo = stageColors[deal.stage] || stageColors.Registered;
            return (
              <Card key={deal.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-slate-500" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{deal.company_name}</p>
                        <p className="text-xs text-slate-500">{deal.industry_vertical}</p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setEditingDeal(deal); setDialogOpen(true); }}>
                          Edit Deal
                        </DropdownMenuItem>
                        {stages.filter(s => s !== deal.stage).map(s => (
                          <DropdownMenuItem key={s} onClick={() => handleStageChange(deal, s)}>
                            Move to {s}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <Badge className={`${stageInfo.bg} ${stageInfo.text}`}>{deal.stage}</Badge>
                      {deal.approval_status === 'Pending' && (
                        <Badge className="bg-amber-100 text-amber-700">Pending Approval</Badge>
                      )}
                    </div>
                    <Progress value={stageInfo.progress} className="h-1.5" />
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <DollarSign className="w-4 h-4 text-slate-400" />
                      <span className="font-semibold">${(deal.arr_estimate || 0).toLocaleString()}</span>
                      <span className="text-slate-400">ARR</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span>{deal.estimated_users || 0} users</span>
                    </div>
                    {deal.expected_close_date && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span>Close: {format(new Date(deal.expected_close_date), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                  </div>

                  {deal.use_case && (
                    <p className="mt-3 text-xs text-slate-500 line-clamp-2">{deal.use_case}</p>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}