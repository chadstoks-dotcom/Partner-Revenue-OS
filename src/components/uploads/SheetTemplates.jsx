import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, ChevronDown, ChevronRight, FileSpreadsheet } from 'lucide-react';

const templates = [
  {
    name: 'Partners',
    entity: 'Partner',
    description: 'Import partner organizations',
    color: 'blue',
    headers: ['name', 'tier', 'primary_contact_name', 'primary_contact_email', 'phone', 'website', 'default_new_license_split', 'default_renewal_split', 'gocanvas_contact_name', 'gocanvas_contact_email', 'status'],
    sample: [
      ['Acme Solutions', 'Gold', 'Jane Smith', 'jane@acme.com', '555-100-2000', 'https://acme.com', '25', '15', 'Bob Johnson', 'bob@gocanvas.com', 'Active'],
      ['BuildRight Inc', 'Silver', 'Tom Lee', 'tom@buildright.com', '555-300-4000', 'https://buildright.com', '20', '12', 'Sarah Davis', 'sarah@gocanvas.com', 'Active'],
    ],
    notes: ['tier must be: Registered, Silver, Gold, or Platinum', 'status must be: Active, Inactive, or Pending', 'split values are percentages (e.g. 20 = 20%)'],
  },
  {
    name: 'Leads',
    entity: 'Lead',
    description: 'Import sales leads',
    color: 'violet',
    headers: ['company_name', 'contact_name', 'contact_email', 'contact_phone', 'industry_vertical', 'use_case', 'estimated_users', 'status', 'source', 'assigned_partner_name', 'notes'],
    sample: [
      ['Metro Builders', 'Chris Ray', 'chris@metro.com', '555-111-2222', 'Construction', 'Safety inspections', '50', 'New', 'GoCanvas', 'Acme Solutions', 'Interested in mobile forms'],
      ['City Health', 'Amanda Pierce', 'amanda@cityhealth.com', '555-333-4444', 'Healthcare', 'Patient intake', '120', 'Shared', 'Partner', 'BuildRight Inc', 'Needs HIPAA compliance'],
    ],
    notes: ['industry_vertical must be: Construction, Healthcare, Government, Retail, Aviation, or Other', 'status must be: New, Shared, Accepted, Rejected, Converted, or Lost', 'source must be: GoCanvas, Partner, Inbound, Event, or Referral'],
  },
  {
    name: 'Deals',
    entity: 'Deal',
    description: 'Import pipeline deals',
    color: 'amber',
    headers: ['company_name', 'contact_name', 'contact_email', 'industry_vertical', 'use_case', 'estimated_users', 'arr_estimate', 'stage', 'close_probability', 'expected_close_date', 'partner_name', 'new_license_split', 'renewal_split', 'notes'],
    sample: [
      ['Metro Builders', 'Chris Ray', 'chris@metro.com', 'Construction', 'Safety inspections', '50', '24000', 'Qualified', '60', '2026-04-30', 'Acme Solutions', '25', '15', 'Strong interest'],
      ['City Health', 'Amanda Pierce', 'amanda@cityhealth.com', 'Healthcare', 'Patient intake', '120', '60000', 'Demo Scheduled', '40', '2026-05-15', 'BuildRight Inc', '20', '12', 'Demo set for March'],
    ],
    notes: ['stage must be: Registered, Qualified, Demo Scheduled, Proposal, Negotiation, Closed Won, or Closed Lost', 'arr_estimate is annual value in dollars (e.g. 24000)', 'expected_close_date format: YYYY-MM-DD'],
  },
  {
    name: 'Revenue',
    entity: 'Revenue',
    description: 'Import closed revenue records',
    color: 'emerald',
    headers: ['partner_name', 'company_name', 'arr', 'revenue_type', 'new_license_split', 'renewal_split', 'partner_earnings', 'start_date', 'renewal_date', 'status'],
    sample: [
      ['Acme Solutions', 'Metro Builders', '24000', 'New', '25', '15', '6000', '2026-01-15', '2027-01-15', 'Active'],
      ['BuildRight Inc', 'City Health', '60000', 'Renewal', '20', '12', '7200', '2025-06-01', '2026-06-01', 'Pending Renewal'],
    ],
    notes: ['revenue_type must be: New, Renewal, or Expansion', 'status must be: Active, Churned, or Pending Renewal', 'arr and partner_earnings are dollar amounts', 'date format: YYYY-MM-DD'],
  },
];

const colorMap = {
  blue: { badge: 'bg-blue-100 text-blue-700', header: 'bg-blue-50 border-blue-200', title: 'text-blue-800', border: 'border-blue-200', icon: 'text-blue-500' },
  violet: { badge: 'bg-violet-100 text-violet-700', header: 'bg-violet-50 border-violet-200', title: 'text-violet-800', border: 'border-violet-200', icon: 'text-violet-500' },
  amber: { badge: 'bg-amber-100 text-amber-700', header: 'bg-amber-50 border-amber-200', title: 'text-amber-800', border: 'border-amber-200', icon: 'text-amber-500' },
  emerald: { badge: 'bg-emerald-100 text-emerald-700', header: 'bg-emerald-50 border-emerald-200', title: 'text-emerald-800', border: 'border-emerald-200', icon: 'text-emerald-500' },
};

function downloadCSV(name, headers, sample) {
  const rows = [headers, ...sample];
  const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name.toLowerCase()}_import_template.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function SheetTemplates() {
  const [expanded, setExpanded] = useState({});

  const toggle = (name) => setExpanded(prev => ({ ...prev, [name]: !prev[name] }));

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2 text-slate-800">
          <FileSpreadsheet className="w-5 h-5 text-slate-500" />
          Google Sheets Import Templates
        </CardTitle>
        <p className="text-sm text-slate-500 mt-1">
          Download a sample CSV for each data type. Use these as a reference when building your Google Sheet — column headers must match exactly.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {templates.map((tpl) => {
          const c = colorMap[tpl.color];
          const isOpen = expanded[tpl.name];
          return (
            <div key={tpl.name} className={`rounded-lg border ${c.border} overflow-hidden`}>
              <button
                className={`w-full flex items-center justify-between px-4 py-3 ${c.header} hover:opacity-90 transition-opacity`}
                onClick={() => toggle(tpl.name)}
              >
                <div className="flex items-center gap-3">
                  <span className={`font-semibold ${c.title}`}>{tpl.name}</span>
                  <span className="text-sm text-slate-500">{tpl.description}</span>
                  <Badge className={`${c.badge} text-xs`}>{tpl.headers.length} columns</Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1 text-xs h-7"
                    onClick={(e) => { e.stopPropagation(); downloadCSV(tpl.name, tpl.headers, tpl.sample); }}
                  >
                    <Download className="w-3 h-3" />
                    Download CSV
                  </Button>
                  {isOpen ? <ChevronDown className="w-4 h-4 text-slate-500" /> : <ChevronRight className="w-4 h-4 text-slate-500" />}
                </div>
              </button>

              {isOpen && (
                <div className="p-4 space-y-4 bg-white">
                  {/* Column reference */}
                  <div>
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Required Columns</p>
                    <div className="flex flex-wrap gap-1.5">
                      {tpl.headers.map(h => (
                        <code key={h} className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded">{h}</code>
                      ))}
                    </div>
                  </div>

                  {/* Sample data preview */}
                  <div>
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Sample Data Preview</p>
                    <div className="overflow-x-auto rounded-lg border border-slate-200">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200">
                            {tpl.headers.map(h => (
                              <th key={h} className="text-left px-2 py-1.5 font-semibold text-slate-600 whitespace-nowrap">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {tpl.sample.map((row, i) => (
                            <tr key={i} className="border-b border-slate-100">
                              {row.map((cell, j) => (
                                <td key={j} className="px-2 py-1.5 text-slate-600 whitespace-nowrap">{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Notes & Valid Values</p>
                    <ul className="space-y-1">
                      {tpl.notes.map((note, i) => (
                        <li key={i} className="text-xs text-slate-600 flex gap-2">
                          <span className="text-slate-400 mt-0.5">•</span>
                          {note}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}