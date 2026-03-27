import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { 
  Users, 
  Handshake, 
  Award,
  FolderKanban,
  Calendar,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function ActionCenter({ 
  pendingLeads, 
  pendingDeals, 
  missingCerts, 
  newKits, 
  monthlyRenewals 
}) {
  const actions = [
    {
      title: 'Leads awaiting acceptance',
      count: pendingLeads,
      icon: Users,
      page: 'Leads',
      priority: pendingLeads > 0 ? 'high' : 'none',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Deals pending approval',
      count: pendingDeals,
      icon: Handshake,
      page: 'Deals',
      priority: pendingDeals > 0 ? 'medium' : 'none',
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100'
    },
    {
      title: 'Missing certifications',
      count: missingCerts,
      icon: Award,
      page: 'Enablement',
      priority: missingCerts > 0 ? 'medium' : 'none',
      color: 'text-violet-600',
      bgColor: 'bg-violet-100'
    },
    {
      title: 'New vertical kits released',
      count: newKits,
      icon: FolderKanban,
      page: 'VerticalKits',
      priority: newKits > 0 ? 'low' : 'none',
      color: 'text-amber-600',
      bgColor: 'bg-amber-100'
    },
    {
      title: 'Renewals this month',
      count: monthlyRenewals,
      icon: Calendar,
      page: 'Revenue',
      priority: monthlyRenewals > 0 ? 'high' : 'none',
      color: 'text-rose-600',
      bgColor: 'bg-rose-100'
    }
  ];

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'high':
        return <Badge className="bg-red-100 text-red-700 text-xs">Urgent</Badge>;
      case 'medium':
        return <Badge className="bg-amber-100 text-amber-700 text-xs">Action Needed</Badge>;
      case 'low':
        return <Badge className="bg-blue-100 text-blue-700 text-xs">New</Badge>;
      default:
        return <Badge className="bg-slate-100 text-slate-500 text-xs">All Clear</Badge>;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-400" />
          Action Center
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {actions.map((action) => (
          <Link key={action.title} to={createPageUrl(action.page)}>
            <div className={`
              group flex items-center gap-3 p-3 rounded-lg transition-all duration-200
              ${action.count > 0 ? 'hover:bg-slate-50' : 'opacity-60'}
            `}>
              <div className={`w-10 h-10 rounded-lg ${action.bgColor} flex items-center justify-center flex-shrink-0`}>
                <action.icon className={`w-5 h-5 ${action.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-700 truncate">{action.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-lg font-bold text-slate-900">{action.count}</span>
                  {getPriorityBadge(action.priority)}
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors ${action.count === 0 ? 'invisible' : ''}`} />
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}