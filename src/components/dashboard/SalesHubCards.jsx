import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { 
  Users, 
  Handshake, 
  Calendar,
  ArrowRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function SalesHubCards({ newLeads, openDeals, upcomingRenewals }) {
  const cards = [
    {
      title: 'New Shared Leads',
      count: newLeads,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      page: 'Leads',
      description: 'Leads awaiting your review'
    },
    {
      title: 'My Open Deals',
      count: openDeals,
      icon: Handshake,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      page: 'Deals',
      description: 'Active pipeline opportunities'
    },
    {
      title: 'Upcoming Renewals',
      count: upcomingRenewals,
      icon: Calendar,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      page: 'Revenue',
      description: 'Renewals in next 90 days'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card) => (
        <Link key={card.title} to={createPageUrl(card.page)}>
          <Card className={`group hover:shadow-lg transition-all duration-300 border-2 ${card.borderColor} hover:border-[#005DAA]`}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 rounded-xl ${card.bgColor} flex items-center justify-center`}>
                  <card.icon className={`w-6 h-6 ${card.color}`} />
                </div>
                <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-[#005DAA] group-hover:translate-x-1 transition-all" />
              </div>
              <div className="mt-4">
                <p className="text-3xl font-bold text-slate-900">{card.count}</p>
                <p className="text-sm font-semibold text-slate-700 mt-1">{card.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{card.description}</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}