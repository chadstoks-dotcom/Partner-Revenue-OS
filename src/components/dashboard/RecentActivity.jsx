import React from 'react';
import { format } from 'date-fns';
import { 
  Users, 
  Handshake, 
  DollarSign,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function RecentActivity({ leads, deals }) {
  const getActivityIcon = (type, status) => {
    if (type === 'lead') {
      return status === 'Accepted' ? CheckCircle2 : status === 'Rejected' ? XCircle : Users;
    }
    return Handshake;
  };

  const getActivityColor = (type, status) => {
    if (status === 'Accepted' || status === 'Closed Won') return 'text-emerald-600 bg-emerald-100';
    if (status === 'Rejected' || status === 'Closed Lost') return 'text-red-600 bg-red-100';
    if (type === 'lead') return 'text-blue-600 bg-blue-100';
    return 'text-violet-600 bg-violet-100';
  };

  // Combine and sort by date
  const activities = [
    ...(leads || []).slice(0, 3).map(l => ({ type: 'lead', data: l, date: l.created_date })),
    ...(deals || []).slice(0, 3).map(d => ({ type: 'deal', data: d, date: d.created_date }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Clock className="w-5 h-5 text-slate-400" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Clock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-sm">No recent activity</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activities.map((activity, idx) => {
              const Icon = getActivityIcon(activity.type, activity.data.status);
              const colorClass = getActivityColor(activity.type, activity.data.status);
              const [textColor, bgColor] = colorClass.split(' ');
              
              return (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className={`w-9 h-9 rounded-lg ${bgColor} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-4 h-4 ${textColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {activity.data.company_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {activity.type === 'lead' ? 'Lead' : 'Deal'} • {activity.data.status}
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 flex-shrink-0">
                    {format(new Date(activity.date), 'MMM d')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}