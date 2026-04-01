'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Box, CheckCircle2, AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { HeroScene } from '@/components/three/HeroScene';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    equipment: { total: 0, available: 0, borrowed: 0, damaged: 0 },
    requests: { pending: 0, active: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user?.role === 'admin') {
          const res = await api.get('/transactions/stats');
          if (res.data.success) {
            setStats(res.data.data);
          }
        } else {
          // If member, we could fetch their personal stats
          const res = await api.get('/equipment'); // just get total
          const myRequests = await api.get('/transactions');
          setStats({
            equipment: { 
              total: res.data.count, 
              available: res.data.data.filter((e: any) => e.status === 'available').length,
              borrowed: 0, damaged: 0 
            },
            requests: {
              active: myRequests.data.data.filter((t: any) => t.status === 'approved').length,
              pending: myRequests.data.data.filter((t: any) => t.status === 'pending').length
            }
          });
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  return (
    <div className="space-y-8 relative">
      {/* Hero Section with 3D Background */}
      <div className="relative rounded-2xl overflow-hidden bg-surface-100 border border-white/5 p-8 md:p-12 min-h-[300px] flex flex-col justify-center">
        <HeroScene />
        <div className="relative z-10 max-w-2xl">
          <Badge variant="info" className="mb-4">v1.0 Live</Badge>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Welcome to Event<span className="text-gradient">Ops</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl">
            Streamline your equipment management, track inventory usage, and handle borrow requests across your organization.
          </p>
          <div className="flex gap-4">
            <Link href="/equipment">
              <Button size="lg" className="shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                Browse Equipment
              </Button>
            </Link>
            {user?.role === 'admin' && (
              <Link href="/admin">
                <Button variant="secondary" size="lg">
                  Admin Panel
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard 
            title="Total Inventory" 
            value={loading ? '...' : stats.equipment.total} 
            icon={Box} 
            description="Total items tracked"
          />
          <StatsCard 
            title={user?.role === 'admin' ? "Active Borrows" : "My Borrows"}
            value={loading ? '...' : stats.requests.active} 
            icon={CheckCircle2} 
            description="Currently in use"
          />
          <StatsCard 
            title={user?.role === 'admin' ? "Pending Approvals" : "My Pending Requests"}
            value={loading ? '...' : stats.requests.pending} 
            icon={Clock} 
            description="Awaiting action"
          />
          <StatsCard 
            title="Requires Attention" 
            value={loading ? '...' : stats.equipment.damaged} 
            icon={AlertTriangle} 
            description="Damaged or missing"
            trend={user?.role === 'admin' && stats.equipment.damaged > 0 ? { value: 100, isPositive: false } : undefined}
          />
        </div>
      </div>
      
      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:bg-surface-50 transition-colors">
          <CardHeader>
            <CardTitle className="text-lg">Recent Equipment</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm mb-4">View the latest additions to your inventory.</p>
            <Link href="/equipment">
              <Button variant="outline" className="w-full justify-between">
                Browse Directory <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
        
        <Card className="hover:bg-surface-50 transition-colors">
          <CardHeader>
            <CardTitle className="text-lg">My Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm mb-4">Check status of your borrow requests.</p>
            <Link href="/requests">
              <Button variant="outline" className="w-full justify-between">
                View Requests <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
