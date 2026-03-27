import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  FileText,
  Search,
  Filter,
  Download,
  Eye,
  Star,
  FolderOpen,
  Presentation,
  Mail,
  Video,
  BookOpen,
  ExternalLink,
  Grid3X3,
  List
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const typeIcons = {
  'Case Study': FileText,
  'Sales Kit': FolderOpen,
  'Pitch Deck': Presentation,
  'Email Template': Mail,
  'Training': BookOpen,
  'Webinar': Video,
  'Documentation': FileText
};

const typeColors = {
  'Case Study': 'bg-emerald-100 text-emerald-700',
  'Sales Kit': 'bg-blue-100 text-blue-700',
  'Pitch Deck': 'bg-violet-100 text-violet-700',
  'Email Template': 'bg-pink-100 text-pink-700',
  'Training': 'bg-amber-100 text-amber-700',
  'Webinar': 'bg-red-100 text-red-700',
  'Documentation': 'bg-slate-100 text-slate-700'
};

const categoryColors = {
  General: 'bg-slate-100 text-slate-700',
  Construction: 'bg-amber-100 text-amber-700',
  Healthcare: 'bg-rose-100 text-rose-700',
  Government: 'bg-blue-100 text-blue-700',
  Retail: 'bg-purple-100 text-purple-700',
  Aviation: 'bg-cyan-100 text-cyan-700'
};

export default function ContentLibrary() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  const { data: content, isLoading } = useQuery({
    queryKey: ['content'],
    queryFn: () => base44.entities.ContentItem.list('-created_date'),
    initialData: []
  });

  const filteredContent = content.filter(item => {
    const matchesSearch = 
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'all' || item.type === typeFilter;
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesType && matchesCategory;
  });

  const featuredContent = content.filter(c => c.is_featured);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Content Library</h1>
        <p className="text-slate-500 text-sm mt-1">Sales kits, case studies, pitch decks, and more</p>
      </div>

      {/* Featured Content */}
      {featuredContent.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500" />
            Featured Content
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {featuredContent.slice(0, 3).map((item) => {
              const Icon = typeIcons[item.type] || FileText;
              return (
                <Card key={item.id} className="group hover:shadow-lg transition-all border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-white">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-12 h-12 rounded-xl ${typeColors[item.type]?.split(' ')[0] || 'bg-slate-100'} flex items-center justify-center`}>
                        <Icon className={`w-6 h-6 ${typeColors[item.type]?.split(' ')[1] || 'text-slate-600'}`} />
                      </div>
                      <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-1">{item.title}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2 mb-3">{item.description}</p>
                    <div className="flex items-center justify-between">
                      <Badge className={typeColors[item.type]}>{item.type}</Badge>
                      {item.file_url && (
                        <a href={item.file_url} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="outline" className="gap-1">
                            <Download className="w-3 h-3" />
                            Download
                          </Button>
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search content..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {Object.keys(typeColors).map(t => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {Object.keys(categoryColors).map(c => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-1 border rounded-lg p-1">
              <Button 
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'} 
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'secondary' : 'ghost'} 
                size="icon"
                onClick={() => setViewMode('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Grid/List */}
      {filteredContent.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-slate-500">
            <FileText className="w-10 h-10 mx-auto mb-3 text-slate-300" />
            <p>No content found</p>
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredContent.map((item) => {
            const Icon = typeIcons[item.type] || FileText;
            return (
              <Card key={item.id} className="group hover:shadow-lg transition-all">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-12 h-12 rounded-xl ${typeColors[item.type]?.split(' ')[0] || 'bg-slate-100'} flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${typeColors[item.type]?.split(' ')[1] || 'text-slate-600'}`} />
                    </div>
                    {item.is_featured && <Star className="w-5 h-5 text-amber-500 fill-amber-500" />}
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-1 line-clamp-1">{item.title}</h3>
                  <p className="text-sm text-slate-500 line-clamp-2 mb-3 min-h-[40px]">{item.description || 'No description'}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge className={typeColors[item.type]}>{item.type}</Badge>
                    <Badge className={categoryColors[item.category]}>{item.category}</Badge>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t">
                    <span className="text-xs text-slate-400">
                      {item.download_count || 0} downloads
                    </span>
                    {item.file_url && (
                      <a href={item.file_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="bg-[#005DAA] hover:bg-[#004A8C] gap-1">
                          <Download className="w-3 h-3" />
                          Download
                        </Button>
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {filteredContent.map((item) => {
                const Icon = typeIcons[item.type] || FileText;
                return (
                  <div key={item.id} className="flex items-center gap-4 p-4 hover:bg-slate-50">
                    <div className={`w-10 h-10 rounded-lg ${typeColors[item.type]?.split(' ')[0] || 'bg-slate-100'} flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-5 h-5 ${typeColors[item.type]?.split(' ')[1] || 'text-slate-600'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 truncate">{item.title}</p>
                      <p className="text-sm text-slate-500 truncate">{item.description}</p>
                    </div>
                    <Badge className={typeColors[item.type]}>{item.type}</Badge>
                    <Badge className={categoryColors[item.category]}>{item.category}</Badge>
                    {item.file_url && (
                      <a href={item.file_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline" className="gap-1">
                          <Download className="w-3 h-3" />
                        </Button>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}