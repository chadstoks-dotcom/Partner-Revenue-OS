import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { 
  PlusCircle, 
  Upload, 
  MessageSquareText, 
  DollarSign,
  Award,
  Users,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const tierColors = {
  Registered: 'bg-slate-100 text-slate-700',
  Silver: 'bg-slate-200 text-slate-800',
  Gold: 'bg-amber-100 text-amber-800',
  Platinum: 'bg-violet-100 text-violet-800'
};

export default function HeroSection({ partner, user }) {
  const quickActions = [
    { label: 'Register Deal', icon: PlusCircle, page: 'Deals', color: 'bg-emerald-500 hover:bg-emerald-600' },
    { label: 'Upload Leads', icon: Upload, page: 'Uploads', color: 'bg-blue-500 hover:bg-blue-600' },
    { label: 'Ask AI', icon: MessageSquareText, page: 'AIAssistant', color: 'bg-violet-500 hover:bg-violet-600' },
    { label: 'View Revenue', icon: DollarSign, page: 'Revenue', color: 'bg-amber-500 hover:bg-amber-600' },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#005DAA] via-[#0070CC] to-[#0084E8] p-6 lg:p-8 text-white">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="relative">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold mb-2">
              Welcome back, {user?.full_name?.split(' ')[0] || 'Partner'}
            </h1>
            <p className="text-blue-100 text-sm lg:text-base">
              Your Partner Revenue OS dashboard • Track leads, deals, and revenue in one place
            </p>
          </div>

          {partner && (
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3">
              <Badge className={`${tierColors[partner.tier] || tierColors.Registered} font-semibold`}>
                {partner.tier} Partner
              </Badge>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="flex items-center gap-2 text-blue-200 text-sm mb-1">
              <Award className="w-4 h-4" />
              Partner Tier
            </div>
            <p className="text-xl font-bold">{partner?.tier || 'Registered'}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="flex items-center gap-2 text-blue-200 text-sm mb-1">
              <Users className="w-4 h-4" />
              GoCanvas Contact
            </div>
            <p className="text-lg font-semibold truncate">{partner?.gocanvas_contact_name || 'Unassigned'}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="flex items-center gap-2 text-blue-200 text-sm mb-1">
              <TrendingUp className="w-4 h-4" />
              Total ARR
            </div>
            <p className="text-xl font-bold">${(partner?.total_arr || 0).toLocaleString()}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="flex items-center gap-2 text-blue-200 text-sm mb-1">
              <DollarSign className="w-4 h-4" />
              Active Deals
            </div>
            <p className="text-xl font-bold">{partner?.active_deals || 0}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3">
          {quickActions.map((action) => (
            <Link key={action.page} to={createPageUrl(action.page)}>
              <Button className={`${action.color} text-white shadow-lg shadow-black/20 gap-2`}>
                <action.icon className="w-4 h-4" />
                {action.label}
              </Button>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}