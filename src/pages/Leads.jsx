import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  Users,
  Plus,
  Search,
  Filter,
  Check,
  X,
  MoreVertical,
  Building2,
  Mail,
  Phone,
  Tag,
  ArrowRight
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

const statusColors = {
  New: 'bg-blue-100 text-blue-700',
  Shared: 'bg-violet-100 text-violet-700',
  Accepted: 'bg-emerald-100 text-emerald-700',
  Rejected: 'bg-red-100 text-red-700',
  Converted: 'bg-green-100 text-green-800',
  Lost: 'bg-slate-100 text-slate-600'
};

const verticalColors = {
  Construction: 'bg-amber-100 text-amber-700',
  Healthcare: 'bg-rose-100 text-rose-700',
  Government: 'bg-blue-100 text-blue-700',
  Retail: 'bg-purple-100 text-purple-700',
  Aviation: 'bg-cyan-100 text-cyan-700',
  Other: 'bg-slate-100 text-slate-600'
};

export default function Leads() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [verticalFilter, setVerticalFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const queryClient = useQueryClient();

  const { data: leads, isLoading } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list('-created_date'),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Lead.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setDialogOpen(false);
      setEditingLead(null);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Lead.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setDialogOpen(false);
      setEditingLead(null);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      company_name: formData.get('company_name'),
      contact_name: formData.get('contact_name'),
      contact_email: formData.get('contact_email'),
      contact_phone: formData.get('contact_phone'),
      industry_vertical: formData.get('industry_vertical'),
      use_case: formData.get('use_case'),
      estimated_users: parseInt(formData.get('estimated_users')) || 0,
      source: formData.get('source'),
      notes: formData.get('notes'),
      status: editingLead ? editingLead.status : 'New'
    };

    if (editingLead) {
      updateMutation.mutate({ id: editingLead.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleStatusChange = (lead, newStatus) => {
    updateMutation.mutate({ id: lead.id, data: { ...lead, status: newStatus } });
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      lead.company_name?.toLowerCase().includes(search.toLowerCase()) ||
      lead.contact_name?.toLowerCase().includes(search.toLowerCase()) ||
      lead.contact_email?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesVertical = verticalFilter === 'all' || lead.industry_vertical === verticalFilter;
    return matchesSearch && matchesStatus && matchesVertical;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads</h1>
          <p className="text-slate-500 text-sm mt-1">Manage and track your shared leads</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#005DAA] hover:bg-[#004A8C] gap-2">
              <Plus className="w-4 h-4" />
              Add Lead
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingLead ? 'Edit Lead' : 'Add New Lead'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Company Name *</Label>
                  <Input name="company_name" defaultValue={editingLead?.company_name} required />
                </div>
                <div>
                  <Label>Contact Name *</Label>
                  <Input name="contact_name" defaultValue={editingLead?.contact_name} required />
                </div>
                <div>
                  <Label>Contact Email *</Label>
                  <Input name="contact_email" type="email" defaultValue={editingLead?.contact_email} required />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input name="contact_phone" defaultValue={editingLead?.contact_phone} />
                </div>
                <div>
                  <Label>Industry Vertical</Label>
                  <Select name="industry_vertical" defaultValue={editingLead?.industry_vertical || 'Other'}>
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
                  <Input name="estimated_users" type="number" defaultValue={editingLead?.estimated_users} />
                </div>
                <div>
                  <Label>Source</Label>
                  <Select name="source" defaultValue={editingLead?.source || 'Partner'}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {['GoCanvas', 'Partner', 'Inbound', 'Event', 'Referral'].map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label>Use Case</Label>
                  <Textarea name="use_case" defaultValue={editingLead?.use_case} rows={2} />
                </div>
                <div className="col-span-2">
                  <Label>Notes</Label>
                  <Textarea name="notes" defaultValue={editingLead?.notes} rows={2} />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); setEditingLead(null); }}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#005DAA] hover:bg-[#004A8C]">
                  {editingLead ? 'Update' : 'Create'} Lead
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search by company, contact, or email..."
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
                {Object.keys(statusColors).map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={verticalFilter} onValueChange={setVerticalFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Vertical" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Verticals</SelectItem>
                {Object.keys(verticalColors).map(v => (
                  <SelectItem key={v} value={v}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Company</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Vertical</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                    <Users className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                    <p>No leads found</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredLeads.map((lead) => (
                  <TableRow key={lead.id} className="hover:bg-slate-50">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center">
                          <Building2 className="w-4 h-4 text-slate-500" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{lead.company_name}</p>
                          <p className="text-xs text-slate-500">{lead.estimated_users || 0} users</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium">{lead.contact_name}</p>
                        <p className="text-xs text-slate-500">{lead.contact_email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={verticalColors[lead.industry_vertical] || verticalColors.Other}>
                        {lead.industry_vertical || 'Other'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[lead.status] || statusColors.New}>
                        {lead.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-slate-600">{lead.source || '-'}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-slate-500">
                        {lead.created_date ? format(new Date(lead.created_date), 'MMM d, yyyy') : '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setEditingLead(lead); setDialogOpen(true); }}>
                            Edit Lead
                          </DropdownMenuItem>
                          {lead.status === 'Shared' && (
                            <>
                              <DropdownMenuItem onClick={() => handleStatusChange(lead, 'Accepted')}>
                                <Check className="w-4 h-4 mr-2 text-emerald-600" />
                                Accept Lead
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusChange(lead, 'Rejected')}>
                                <X className="w-4 h-4 mr-2 text-red-600" />
                                Reject Lead
                              </DropdownMenuItem>
                            </>
                          )}
                          {lead.status === 'Accepted' && (
                            <DropdownMenuItem onClick={() => handleStatusChange(lead, 'Converted')}>
                              <ArrowRight className="w-4 h-4 mr-2 text-blue-600" />
                              Convert to Deal
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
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