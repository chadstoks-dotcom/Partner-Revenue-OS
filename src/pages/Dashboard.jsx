import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import HeroSection from '../components/dashboard/HeroSection';
import SalesHubCards from '../components/dashboard/SalesHubCards';
import ActionCenter from '../components/dashboard/ActionCenter';
import RecentActivity from '../components/dashboard/RecentActivity';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // Fetch partner data
  const { data: partners } = useQuery({
    queryKey: ['partners'],
    queryFn: () => base44.entities.Partner.list(),
    initialData: []
  });

  // Fetch leads
  const { data: leads, isLoading: leadsLoading } = useQuery({
    queryKey: ['leads'],
    queryFn: () => base44.entities.Lead.list('-created_date', 50),
    initialData: []
  });

  // Fetch deals
  const { data: deals, isLoading: dealsLoading } = useQuery({
    queryKey: ['deals'],
    queryFn: () => base44.entities.Deal.list('-created_date', 50),
    initialData: []
  });

  // Fetch revenue
  const { data: revenue } = useQuery({
    queryKey: ['revenue'],
    queryFn: () => base44.entities.Revenue.list(),
    initialData: []
  });

  // Fetch certifications
  const { data: certifications } = useQuery({
    queryKey: ['certifications'],
    queryFn: () => base44.entities.Certification.list(),
    initialData: []
  });

  // Fetch vertical kits
  const { data: kits } = useQuery({
    queryKey: ['verticalKits'],
    queryFn: () => base44.entities.VerticalKit.list('-created_date', 10),
    initialData: []
  });

  // Get first partner (for demo) - in real app, filter by user's partner
  const currentPartner = partners[0];

  // Calculate metrics
  const newLeads = leads.filter(l => l.status === 'Shared' || l.status === 'New').length;
  const openDeals = deals.filter(d => !['Closed Won', 'Closed Lost'].includes(d.stage)).length;
  
  // Upcoming renewals (next 90 days)
  const now = new Date();
  const ninetyDaysFromNow = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
  const upcomingRenewals = revenue.filter(r => {
    if (!r.renewal_date) return false;
    const renewalDate = new Date(r.renewal_date);
    return renewalDate >= now && renewalDate <= ninetyDaysFromNow;
  }).length;

  // Action center metrics
  const pendingLeads = leads.filter(l => l.status === 'Shared').length;
  const pendingDeals = deals.filter(d => d.approval_status === 'Pending').length;
  const missingCerts = certifications.filter(c => c.status === 'Not Started' || c.status === 'Expired').length;
  const newKits = kits.filter(k => {
    const createdDate = new Date(k.created_date);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    return createdDate >= thirtyDaysAgo;
  }).length;
  const monthlyRenewals = revenue.filter(r => {
    if (!r.renewal_date) return false;
    const renewalDate = new Date(r.renewal_date);
    return renewalDate.getMonth() === now.getMonth() && renewalDate.getFullYear() === now.getFullYear();
  }).length;

  const isLoading = leadsLoading || dealsLoading;

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <HeroSection partner={currentPartner} user={user} />

      {/* Sales Hub Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : (
        <SalesHubCards 
          newLeads={newLeads}
          openDeals={openDeals}
          upcomingRenewals={upcomingRenewals}
        />
      )}

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Action Center */}
        <ActionCenter 
          pendingLeads={pendingLeads}
          pendingDeals={pendingDeals}
          missingCerts={missingCerts}
          newKits={newKits}
          monthlyRenewals={monthlyRenewals}
        />

        {/* Recent Activity */}
        <RecentActivity leads={leads} deals={deals} />
      </div>
    </div>
  );
}