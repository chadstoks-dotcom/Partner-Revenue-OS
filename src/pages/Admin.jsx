import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Settings,
  Upload,
  Users,
  FileSpreadsheet,
  Building2,
  Shield,
  Brain,
  Plus,
  Trash2,
  Edit,
  MoreVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function Admin() {
  const [user, setUser] = useState(null);
  const [partnerDialogOpen, setPartnerDialogOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: partners } = useQuery({
    queryKey: ['partners'],
    queryFn: () => base44.entities.Partner.list(),
    initialData: []
  });

  const { data: leads } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list(),
    initialData: []
  });

  const createPartnerMutation = useMutation({
    mutationFn: (data) => base44.entities.Partner.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      setPartnerDialogOpen(false);
      setEditingPartner(null);
    }
  });

  const updatePartnerMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Partner.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      setPartnerDialogOpen(false);
      setEditingPartner(null);
    }
  });

  const deletePartnerMutation = useMutation({
    mutationFn: (id) => base44.entities.Partner.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['partners'] })
  });

  const handlePartnerSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      tier: formData.get('tier'),
      primary_contact_name: formData.get('primary_contact_name'),
      primary_contact_email: formData.get('primary_contact_email'),
      phone: formData.get('phone'),
      default_new_license_split: parseInt(formData.get('default_new_license_split')) || 20,
      default_renewal_split: parseInt(formData.get('default_renewal_split')) || 15,
      gocanvas_contact_name: formData.get('gocanvas_contact_name'),
      gocanvas_contact_email: formData.get('gocanvas_contact_email'),
      status: 'Active'
    };

    if (editingPartner) {
      updatePartnerMutation.mutate({ id: editingPartner.id, data });
    } else {
      createPartnerMutation.mutate(data);
    }
  };

  const tierColors = {
    Registered: 'bg-slate-100 text-slate-700',
    Silver: 'bg-slate-200 text-slate-800',
    Gold: 'bg-amber-100 text-amber-800',
    Platinum: 'bg-violet-100 text-violet-800'
  };

  if (user?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <Shield className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <h2 className="text-xl font-semibold text-slate-900 mb-2">Admin Access Required</h2>
            <p className="text-slate-500">You need administrator privileges to access this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
        <p className="text-slate-500 text-sm mt-1">Manage partners, leads, revenue, and settings</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <Building2 className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{partners.length}</p>
              <p className="text-sm text-slate-500">Partners</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
              <Users className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{leads.length}</p>
              <p className="text-sm text-slate-500">Total Leads</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
              <FileSpreadsheet className="w-6 h-6 text-violet-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{leads.filter(l => l.status === 'Shared').length}</p>
              <p className="text-sm text-slate-500">Pending Leads</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="partners" className="space-y-6">
        <TabsList>
          <TabsTrigger value="partners">Partners</TabsTrigger>
          <TabsTrigger value="uploads">Bulk Uploads</TabsTrigger>
          <TabsTrigger value="ai">AI Training</TabsTrigger>
        </TabsList>

        {/* Partners Tab */}
        <TabsContent value="partners" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Manage Partners</h2>
            <Dialog open={partnerDialogOpen} onOpenChange={setPartnerDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#005DAA] hover:bg-[#004A8C] gap-2">
                  <Plus className="w-4 h-4" />
                  Add Partner
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{editingPartner ? 'Edit Partner' : 'Add New Partner'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handlePartnerSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label>Organization Name *</Label>
                      <Input name="name" defaultValue={editingPartner?.name} required />
                    </div>
                    <div>
                      <Label>Tier</Label>
                      <Select name="tier" defaultValue={editingPartner?.tier || 'Registered'}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {['Registered', 'Silver', 'Gold', 'Platinum'].map(t => (
                            <SelectItem key={t} value={t}>{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <Input name="phone" defaultValue={editingPartner?.phone} />
                    </div>
                    <div>
                      <Label>Primary Contact Name</Label>
                      <Input name="primary_contact_name" defaultValue={editingPartner?.primary_contact_name} />
                    </div>
                    <div>
                      <Label>Primary Contact Email</Label>
                      <Input name="primary_contact_email" type="email" defaultValue={editingPartner?.primary_contact_email} />
                    </div>
                    <div>
                      <Label>New License Split %</Label>
                      <Input name="default_new_license_split" type="number" defaultValue={editingPartner?.default_new_license_split || 20} />
                    </div>
                    <div>
                      <Label>Renewal Split %</Label>
                      <Input name="default_renewal_split" type="number" defaultValue={editingPartner?.default_renewal_split || 15} />
                    </div>
                    <div>
                      <Label>GoCanvas Contact Name</Label>
                      <Input name="gocanvas_contact_name" defaultValue={editingPartner?.gocanvas_contact_name} />
                    </div>
                    <div>
                      <Label>GoCanvas Contact Email</Label>
                      <Input name="gocanvas_contact_email" type="email" defaultValue={editingPartner?.gocanvas_contact_email} />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={() => { setPartnerDialogOpen(false); setEditingPartner(null); }}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-[#005DAA] hover:bg-[#004A8C]">
                      {editingPartner ? 'Update' : 'Create'} Partner
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>Partner</TableHead>
                    <TableHead>Tier</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Rev Share</TableHead>
                    <TableHead>GoCanvas Contact</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {partners.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                        No partners added yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    partners.map((partner) => (
                      <TableRow key={partner.id}>
                        <TableCell>
                          <p className="font-medium">{partner.name}</p>
                        </TableCell>
                        <TableCell>
                          <Badge className={tierColors[partner.tier]}>{partner.tier}</Badge>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{partner.primary_contact_name}</p>
                          <p className="text-xs text-slate-500">{partner.primary_contact_email}</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">New: {partner.default_new_license_split}%</p>
                          <p className="text-xs text-slate-500">Renewal: {partner.default_renewal_split}%</p>
                        </TableCell>
                        <TableCell>
                          <p className="text-sm">{partner.gocanvas_contact_name || '-'}</p>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => { setEditingPartner(partner); setPartnerDialogOpen(true); }}>
                                <Edit className="w-4 h-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => deletePartnerMutation.mutate(partner.id)}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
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
        </TabsContent>

        {/* Bulk Uploads Tab */}
        <TabsContent value="uploads" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-blue-600" />
                  Upload Leads
                </CardTitle>
                <CardDescription>Import leads via Google Sheets or CSV</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center">
                  <Upload className="w-10 h-10 mx-auto mb-4 text-slate-400" />
                  <p className="text-slate-600 mb-4">Drag and drop your CSV file here</p>
                  <Input type="file" accept=".csv,.xlsx" className="max-w-xs mx-auto" />
                </div>
                <Alert className="mt-4">
                  <AlertDescription>
                    Required columns: Company Name, Contact Name, Email, Industry Vertical, Partner (optional)
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  Upload Revenue Data
                </CardTitle>
                <CardDescription>Import ARR and partner splits via CSV</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center">
                  <Upload className="w-10 h-10 mx-auto mb-4 text-slate-400" />
                  <p className="text-slate-600 mb-4">Drag and drop your CSV file here</p>
                  <Input type="file" accept=".csv,.xlsx" className="max-w-xs mx-auto" />
                </div>
                <Alert className="mt-4">
                  <AlertDescription>
                    Required columns: Deal ID, ARR, Partner, New Split %, Renewal Split %
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* AI Training Tab */}
        <TabsContent value="ai" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-violet-600" />
                AI Knowledge Base
              </CardTitle>
              <CardDescription>Upload content to train the AI Assistant</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center">
                <Brain className="w-10 h-10 mx-auto mb-4 text-violet-400" />
                <p className="text-slate-600 mb-4">Upload documents to enhance AI knowledge</p>
                <Input type="file" accept=".pdf,.doc,.docx,.txt" multiple className="max-w-xs mx-auto" />
              </div>
              <Alert className="mt-4">
                <AlertDescription>
                  Supported formats: PDF, Word documents, text files. The AI will use this content to provide better answers about GoCanvas products and partner programs.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}