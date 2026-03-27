import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  GraduationCap,
  Award,
  BookOpen,
  Video,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronRight,
  Play,
  Trophy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const statusIcons = {
  'Not Started': Clock,
  'In Progress': Play,
  'Completed': CheckCircle2,
  'Expired': AlertCircle
};

const statusColors = {
  'Not Started': 'bg-slate-100 text-slate-700',
  'In Progress': 'bg-blue-100 text-blue-700',
  'Completed': 'bg-emerald-100 text-emerald-700',
  'Expired': 'bg-red-100 text-red-700'
};

const trainingPaths = [
  {
    id: 'sales',
    name: 'Sales Fundamentals',
    type: 'Sales',
    description: 'Master GoCanvas sales techniques and value propositions',
    modules: ['Platform Overview', 'Value Proposition', 'Objection Handling', 'Demo Best Practices'],
    duration: '4 hours',
    required: true
  },
  {
    id: 'technical',
    name: 'Technical Certification',
    type: 'Technical',
    description: 'Deep dive into GoCanvas platform capabilities and integrations',
    modules: ['Form Building', 'Workflows', 'Integrations', 'API Basics'],
    duration: '6 hours',
    required: true
  },
  {
    id: 'implementation',
    name: 'Implementation Specialist',
    type: 'Implementation',
    description: 'Learn to successfully deploy GoCanvas for customers',
    modules: ['Project Planning', 'Data Migration', 'User Training', 'Go-Live Support'],
    duration: '8 hours',
    required: false
  }
];

export default function Enablement() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: certifications, isLoading } = useQuery({
    queryKey: ['certifications'],
    queryFn: () => base44.entities.Certification.list(),
    initialData: []
  });

  // Calculate stats
  const totalCerts = certifications.length;
  const completedCerts = certifications.filter(c => c.status === 'Completed').length;
  const inProgressCerts = certifications.filter(c => c.status === 'In Progress').length;
  const expiredCerts = certifications.filter(c => c.status === 'Expired').length;
  const certScore = totalCerts > 0 ? Math.round((completedCerts / totalCerts) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Enablement</h1>
        <p className="text-slate-500 text-sm mt-1">Certifications, training paths, and learning resources</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-violet-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Cert Score</p>
                <p className="text-2xl font-bold text-slate-900">{certScore}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Completed</p>
                <p className="text-2xl font-bold text-slate-900">{completedCerts}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                <Play className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">In Progress</p>
                <p className="text-2xl font-bold text-slate-900">{inProgressCerts}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Expired</p>
                <p className="text-2xl font-bold text-slate-900">{expiredCerts}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content */}
      <Tabs defaultValue="paths" className="space-y-6">
        <TabsList>
          <TabsTrigger value="paths">Training Paths</TabsTrigger>
          <TabsTrigger value="certifications">My Certifications</TabsTrigger>
        </TabsList>

        {/* Training Paths */}
        <TabsContent value="paths" className="space-y-4">
          {trainingPaths.map((path) => {
            const cert = certifications.find(c => c.certification_type === path.type);
            const status = cert?.status || 'Not Started';
            const StatusIcon = statusIcons[status];
            const progress = status === 'Completed' ? 100 : status === 'In Progress' ? 50 : 0;

            return (
              <Card key={path.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-slate-900">{path.name}</h3>
                        {path.required && (
                          <Badge className="bg-red-100 text-red-700 text-xs">Required</Badge>
                        )}
                        <Badge className={statusColors[status]}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {status}
                        </Badge>
                      </div>
                      <p className="text-slate-600 text-sm mb-3">{path.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {path.modules.map((module, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {module}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Progress & Action */}
                    <div className="lg:w-48 space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-500">Progress</span>
                          <span className="font-medium">{progress}%</span>
                        </div>
                        <Progress value={progress} className="h-2" />
                      </div>
                      <div className="flex items-center justify-between text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {path.duration}
                        </span>
                      </div>
                      <Button 
                        className={`w-full ${status === 'Completed' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-[#005DAA] hover:bg-[#004A8C]'}`}
                        disabled={status === 'Completed'}
                      >
                        {status === 'Not Started' ? 'Start Training' : 
                         status === 'In Progress' ? 'Continue' : 
                         'Completed'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* Certifications */}
        <TabsContent value="certifications" className="space-y-4">
          {certifications.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Award className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-600 font-medium">No certifications yet</p>
                <p className="text-sm text-slate-500 mt-1">Complete a training path to earn certifications</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {certifications.map((cert) => {
                const StatusIcon = statusIcons[cert.status] || Clock;
                return (
                  <Card key={cert.id}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#005DAA] to-[#0084E8] flex items-center justify-center">
                          <Award className="w-6 h-6 text-white" />
                        </div>
                        <Badge className={statusColors[cert.status]}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {cert.status}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-slate-900">{cert.certification_name}</h3>
                      <p className="text-sm text-slate-500 mt-1">{cert.certification_type} Certification</p>
                      {cert.completion_date && (
                        <p className="text-xs text-slate-400 mt-2">
                          Completed: {new Date(cert.completion_date).toLocaleDateString()}
                        </p>
                      )}
                      {cert.score && (
                        <div className="mt-3 flex items-center gap-2">
                          <span className="text-sm text-slate-500">Score:</span>
                          <span className="font-bold text-lg text-emerald-600">{cert.score}%</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}