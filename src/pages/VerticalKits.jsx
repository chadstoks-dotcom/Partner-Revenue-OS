import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  FolderKanban,
  Search,
  Mail,
  FileText,
  Presentation,
  MessageSquare,
  Calculator,
  ChevronRight,
  Building2,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const industryColors = {
  Construction: { bg: 'bg-amber-500', light: 'bg-amber-100', text: 'text-amber-700', icon: '🏗️' },
  Healthcare: { bg: 'bg-rose-500', light: 'bg-rose-100', text: 'text-rose-700', icon: '🏥' },
  Government: { bg: 'bg-blue-500', light: 'bg-blue-100', text: 'text-blue-700', icon: '🏛️' },
  Retail: { bg: 'bg-purple-500', light: 'bg-purple-100', text: 'text-purple-700', icon: '🏪' },
  Aviation: { bg: 'bg-cyan-500', light: 'bg-cyan-100', text: 'text-cyan-700', icon: '✈️' }
};

const industries = ['Construction', 'Healthcare', 'Government', 'Retail', 'Aviation'];

export default function VerticalKits() {
  const [activeIndustry, setActiveIndustry] = useState('Construction');
  const [search, setSearch] = useState('');

  const { data: kits, isLoading } = useQuery({
    queryKey: ['verticalKits'],
    queryFn: () => base44.entities.VerticalKit.list(),
    initialData: []
  });

  const activeKit = kits.find(k => k.industry === activeIndustry);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Vertical Sales Kits</h1>
        <p className="text-slate-500 text-sm mt-1">Industry-specific resources, messaging, and case studies</p>
      </div>

      {/* Industry Tabs */}
      <div className="flex flex-wrap gap-3">
        {industries.map((industry) => {
          const colors = industryColors[industry];
          const isActive = activeIndustry === industry;
          const kit = kits.find(k => k.industry === industry);
          return (
            <button
              key={industry}
              onClick={() => setActiveIndustry(industry)}
              className={`
                flex items-center gap-2 px-4 py-3 rounded-xl border-2 transition-all
                ${isActive 
                  ? `${colors.light} border-current ${colors.text} shadow-sm` 
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }
              `}
            >
              <span className="text-xl">{colors.icon}</span>
              <span className="font-medium">{industry}</span>
              {kit && (
                <Badge className={`${colors.light} ${colors.text} text-xs`}>
                  {kit.email_templates?.length || 0} templates
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      {/* Kit Content */}
      {activeKit ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">{industryColors[activeIndustry].icon}</span>
                  {activeKit.name || `${activeIndustry} Sales Kit`}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">{activeKit.description || `Complete sales resources for the ${activeIndustry} industry.`}</p>
                
                {activeKit.key_features?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-slate-900 mb-2">Key Features to Highlight:</p>
                    <div className="flex flex-wrap gap-2">
                      {activeKit.key_features.map((feature, idx) => (
                        <Badge key={idx} variant="outline">{feature}</Badge>
                      ))}
                    </div>
                  </div>
                )}

                {activeKit.target_personas?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-slate-900 mb-2">Target Personas:</p>
                    <div className="flex flex-wrap gap-2">
                      {activeKit.target_personas.map((persona, idx) => (
                        <Badge key={idx} className={`${industryColors[activeIndustry].light} ${industryColors[activeIndustry].text}`}>
                          {persona}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Email Templates */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-slate-500" />
                  Email Templates
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activeKit.email_templates?.length > 0 ? (
                  <Accordion type="single" collapsible className="w-full">
                    {activeKit.email_templates.map((template, idx) => (
                      <AccordionItem key={idx} value={`email-${idx}`}>
                        <AccordionTrigger className="hover:no-underline">
                          <span className="text-left font-medium">{template.title}</span>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3 pt-2">
                            <div>
                              <p className="text-xs text-slate-500 mb-1">Subject:</p>
                              <p className="text-sm font-medium bg-slate-50 p-2 rounded">{template.subject}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 mb-1">Body:</p>
                              <p className="text-sm whitespace-pre-wrap bg-slate-50 p-3 rounded">{template.body}</p>
                            </div>
                            <Button variant="outline" size="sm" className="gap-2">
                              <FileText className="w-4 h-4" />
                              Copy Template
                            </Button>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <p className="text-slate-500 text-center py-4">No email templates available yet</p>
                )}
              </CardContent>
            </Card>

            {/* Demo Messaging */}
            {activeKit.demo_messaging && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-slate-500" />
                    Demo Messaging
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 whitespace-pre-wrap">{activeKit.demo_messaging}</p>
                </CardContent>
              </Card>
            )}

            {/* ROI Positioning */}
            {activeKit.roi_positioning && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-slate-500" />
                    ROI Positioning
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 whitespace-pre-wrap">{activeKit.roi_positioning}</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Resources */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Resources</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {activeKit.pitch_deck_url && (
                  <a 
                    href={activeKit.pitch_deck_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                      <Presentation className="w-5 h-5 text-violet-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">Pitch Deck</p>
                      <p className="text-xs text-slate-500">PowerPoint / Google Slides</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400" />
                  </a>
                )}

                {activeKit.case_study_urls?.map((url, idx) => (
                  <a 
                    key={idx}
                    href={url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">Case Study {idx + 1}</p>
                      <p className="text-xs text-slate-500">PDF Document</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400" />
                  </a>
                ))}

                {!activeKit.pitch_deck_url && !activeKit.case_study_urls?.length && (
                  <p className="text-sm text-slate-500 text-center py-4">No resources uploaded yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <FolderKanban className="w-12 h-12 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-600 font-medium">No sales kit available for {activeIndustry}</p>
            <p className="text-sm text-slate-500 mt-1">Check back soon for updated resources</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}