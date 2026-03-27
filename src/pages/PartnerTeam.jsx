import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  UserCircle,
  Plus,
  Search,
  Mail,
  Phone,
  MapPin,
  MoreVertical,
  Briefcase,
  Upload
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

const roleColors = {
  Sales: 'bg-blue-100 text-blue-700',
  Technical: 'bg-violet-100 text-violet-700',
  Marketing: 'bg-pink-100 text-pink-700',
  Executive: 'bg-amber-100 text-amber-700'
};

export default function PartnerTeam() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const queryClient = useQueryClient();

  const { data: members, isLoading } = useQuery({
    queryKey: ['partnerTeam'],
    queryFn: () => base44.entities.PartnerTeamMember.list('-created_date'),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PartnerTeamMember.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerTeam'] });
      setDialogOpen(false);
      setEditingMember(null);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PartnerTeamMember.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerTeam'] });
      setDialogOpen(false);
      setEditingMember(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PartnerTeamMember.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerTeam'] });
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      role: formData.get('role'),
      region: formData.get('region'),
      phone: formData.get('phone'),
      is_primary: formData.get('is_primary') === 'on',
      partner_id: 'default', // In real app, get from user context
      partner_name: 'Partner Organization'
    };

    if (editingMember) {
      updateMutation.mutate({ id: editingMember.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredMembers = members.filter(m => {
    const matchesSearch = 
      m.name?.toLowerCase().includes(search.toLowerCase()) ||
      m.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'all' || m.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Partner Team</h1>
          <p className="text-slate-500 text-sm mt-1">Manage your team members</p>
        </div>
        <div className="flex gap-3">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#005DAA] hover:bg-[#004A8C] gap-2">
                <Plus className="w-4 h-4" />
                Add Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingMember ? 'Edit Team Member' : 'Add Team Member'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Full Name *</Label>
                    <Input name="name" defaultValue={editingMember?.name} required />
                  </div>
                  <div className="col-span-2">
                    <Label>Email *</Label>
                    <Input name="email" type="email" defaultValue={editingMember?.email} required />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input name="phone" defaultValue={editingMember?.phone} />
                  </div>
                  <div>
                    <Label>Role *</Label>
                    <Select name="role" defaultValue={editingMember?.role || 'Sales'}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['Sales', 'Technical', 'Marketing', 'Executive'].map(r => (
                          <SelectItem key={r} value={r}>{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2">
                    <Label>Region</Label>
                    <Input name="region" defaultValue={editingMember?.region} placeholder="e.g. North America" />
                  </div>
                  <div className="col-span-2 flex items-center justify-between">
                    <Label htmlFor="is_primary">Primary Contact</Label>
                    <Switch name="is_primary" id="is_primary" defaultChecked={editingMember?.is_primary} />
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => { setDialogOpen(false); setEditingMember(null); }}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#005DAA] hover:bg-[#004A8C]">
                    {editingMember ? 'Update' : 'Add'} Member
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search by name or email..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {['Sales', 'Technical', 'Marketing', 'Executive'].map(r => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredMembers.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center text-slate-500">
              <UserCircle className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p>No team members found</p>
            </CardContent>
          </Card>
        ) : (
          filteredMembers.map((member) => {
            const initials = member.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
            return (
              <Card key={member.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-[#005DAA] text-white font-semibold">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-slate-900 flex items-center gap-2">
                          {member.name}
                          {member.is_primary && (
                            <Badge className="bg-amber-100 text-amber-700 text-xs">Primary</Badge>
                          )}
                        </p>
                        <Badge className={roleColors[member.role] || roleColors.Sales}>
                          {member.role}
                        </Badge>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setEditingMember(member); setDialogOpen(true); }}>
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-red-600"
                          onClick={() => deleteMutation.mutate(member.id)}
                        >
                          Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <span className="truncate">{member.email}</span>
                    </div>
                    {member.phone && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span>{member.phone}</span>
                      </div>
                    )}
                    {member.region && (
                      <div className="flex items-center gap-2 text-slate-600">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span>{member.region}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}