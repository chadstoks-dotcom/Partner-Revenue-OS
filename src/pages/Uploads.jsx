import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  Upload,
  FileText,
  Folder,
  Search,
  Trash2,
  Download,
  File,
  FileSpreadsheet,
  Image,
  TableProperties,
  RefreshCw,
  CheckCircle2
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SheetTemplates from '@/components/uploads/SheetTemplates';

const typeColors = {
  'Customer File': 'bg-blue-100 text-blue-700',
  'Deal Documentation': 'bg-violet-100 text-violet-700',
  'Contract': 'bg-emerald-100 text-emerald-700',
  'Proposal': 'bg-amber-100 text-amber-700',
  'Other': 'bg-slate-100 text-slate-700'
};

const getFileIcon = (fileName) => {
  const ext = fileName?.split('.').pop()?.toLowerCase();
  if (['pdf'].includes(ext)) return FileText;
  if (['xls', 'xlsx', 'csv'].includes(ext)) return FileSpreadsheet;
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return Image;
  return File;
};

export default function Uploads() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  // Google Sheets state
  const [sheetId, setSheetId] = useState('');
  const [sheetRange, setSheetRange] = useState('Sheet1');
  const [sheetData, setSheetData] = useState(null);
  const [sheetLoading, setSheetLoading] = useState(false);
  const [sheetError, setSheetError] = useState('');

  const loadFromSheet = async () => {
    if (!sheetId.trim()) return;
    setSheetLoading(true);
    setSheetError('');
    setSheetData(null);
    try {
      const res = await base44.functions.invoke('readGoogleSheet', {
        spreadsheet_id: sheetId.trim(),
        range: sheetRange.trim() || 'Sheet1'
      });
      setSheetData(res.data);
    } catch (err) {
      setSheetError(err.message || 'Failed to load sheet');
    } finally {
      setSheetLoading(false);
    }
  };

  const { data: files } = useQuery({
    queryKey: ['partnerFiles'],
    queryFn: () => base44.entities.PartnerFile.list('-created_date'),
    initialData: []
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PartnerFile.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerFiles'] });
      setDialogOpen(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PartnerFile.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerFiles'] });
    }
  });

  const handleFileUpload = async (e) => {
    e.preventDefault();
    setUploading(true);
    
    const formData = new FormData(e.target);
    const fileInput = e.target.querySelector('input[type="file"]');
    const file = fileInput?.files?.[0];

    if (file) {
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        
        const data = {
          file_name: file.name,
          file_url: file_url,
          file_type: formData.get('file_type'),
          description: formData.get('description'),
          folder: formData.get('folder') || 'General',
          partner_id: 'default',
          partner_name: 'Partner'
        };
        
        createMutation.mutate(data);
      } catch (error) {
        console.error('Upload failed:', error);
      }
    }
    
    setUploading(false);
  };

  const filteredFiles = files.filter(f => {
    const matchesSearch = f.file_name?.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'all' || f.file_type === typeFilter;
    return matchesSearch && matchesType;
  });

  const folders = [...new Set(files.map(f => f.folder || 'General'))];
  const filesByFolder = folders.reduce((acc, folder) => {
    acc[folder] = filteredFiles.filter(f => (f.folder || 'General') === folder);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Uploads</h1>
          <p className="text-slate-500 text-sm mt-1">Upload files or import from Google Sheets</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#005DAA] hover:bg-[#004A8C] gap-2">
              <Upload className="w-4 h-4" />
              Upload File
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload File</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleFileUpload} className="space-y-4">
              <div>
                <Label>File *</Label>
                <Input type="file" name="file" required className="cursor-pointer" />
              </div>
              <div>
                <Label>File Type</Label>
                <Select name="file_type" defaultValue="Other">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(typeColors).map(t => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Folder</Label>
                <Input name="folder" placeholder="e.g. Q1 2024, Client ABC" />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea name="description" rows={2} placeholder="Optional description" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#005DAA] hover:bg-[#004A8C]" disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Upload'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search files..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {Object.keys(typeColors).map(t => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <SheetTemplates />

      {/* Google Sheets Import */}
      <Card className="border-green-200 bg-green-50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2 text-green-800">
            <TableProperties className="w-5 h-5 text-green-600" />
            Import from Google Sheets
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Label className="text-xs text-slate-600 mb-1 block">Spreadsheet ID or URL</Label>
              <Input
                placeholder="e.g. 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
                value={sheetId}
                onChange={(e) => {
                  // Accept full URL or just the ID
                  const val = e.target.value;
                  const match = val.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
                  setSheetId(match ? match[1] : val);
                }}
                className="bg-white"
              />
            </div>
            <div className="w-full sm:w-36">
              <Label className="text-xs text-slate-600 mb-1 block">Sheet / Range</Label>
              <Input
                placeholder="Sheet1"
                value={sheetRange}
                onChange={(e) => setSheetRange(e.target.value)}
                className="bg-white"
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={loadFromSheet}
                disabled={!sheetId.trim() || sheetLoading}
                className="bg-green-600 hover:bg-green-700 gap-2 w-full sm:w-auto"
              >
                {sheetLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                Load
              </Button>
            </div>
          </div>

          {sheetError && (
            <p className="text-sm text-red-600">{sheetError}</p>
          )}

          {sheetData && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-green-700 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                {sheetData.rows.length} rows loaded from Google Sheets
              </div>
              <div className="overflow-x-auto rounded-lg border border-green-200 bg-white">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-green-100 border-b border-green-200">
                      {sheetData.headers.map((h, i) => (
                        <th key={i} className="text-left px-3 py-2 font-semibold text-green-800 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sheetData.rows.map((row, i) => (
                      <tr key={i} className="border-b border-slate-100 hover:bg-slate-50">
                        {sheetData.headers.map((h, j) => (
                          <td key={j} className="px-3 py-2 text-slate-700 whitespace-nowrap">{row[h]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {Object.entries(filesByFolder).map(([folder, folderFiles]) => (
        folderFiles.length > 0 && (
          <Card key={folder}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Folder className="w-5 h-5 text-amber-500" />
                {folder}
                <Badge variant="outline">{folderFiles.length} files</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {folderFiles.map((file) => {
                  const FileIcon = getFileIcon(file.file_name);
                  return (
                    <div key={file.id} className="flex items-center gap-4 p-4 hover:bg-slate-50">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                        <FileIcon className="w-5 h-5 text-slate-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 truncate">{file.file_name}</p>
                        <p className="text-sm text-slate-500 truncate">{file.description || 'No description'}</p>
                      </div>
                      <Badge className={typeColors[file.file_type] || typeColors.Other}>
                        {file.file_type}
                      </Badge>
                      <span className="text-sm text-slate-400 hidden sm:block">
                        {file.created_date ? format(new Date(file.created_date), 'MMM d, yyyy') : '-'}
                      </span>
                      <div className="flex gap-1">
                        {file.file_url && (
                          <a href={file.file_url} target="_blank" rel="noopener noreferrer">
                            <Button size="icon" variant="ghost">
                              <Download className="w-4 h-4" />
                            </Button>
                          </a>
                        )}
                        <Button 
                          size="icon" 
                          variant="ghost"
                          onClick={() => deleteMutation.mutate(file.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )
      ))}

      {filteredFiles.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-slate-500">
            <Upload className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <p>No files uploaded yet</p>
            <p className="text-sm mt-1">Click "Upload File" to get started</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}