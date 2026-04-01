'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';

export default function AdminPanel() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending'); // 'pending' | 'all'

  useEffect(() => {
    if (!isLoading && user?.role !== 'admin') {
      router.push('/dashboard');
    } else if (user?.role === 'admin') {
      fetchTransactions();
    }
  }, [user, isLoading, filter]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const url = filter === 'pending' ? '/transactions?status=pending' : '/transactions';
      const res = await api.get(url);
      if (res.data.success) {
        setTransactions(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      await api.put(`/transactions/${id}/${action}`);
      toast.success(`Request ${action}d successfully`);
      fetchTransactions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || `Failed to ${action} request`);
    }
  };

  if (isLoading || user?.role !== 'admin') {
    return null; // Will redirect via useEffect
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="warning">Pending</Badge>;
      case 'approved': return <Badge variant="success">Approved</Badge>;
      case 'rejected': return <Badge variant="danger">Rejected</Badge>;
      case 'returned': return <Badge variant="default">Returned</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          Admin Panel <Badge variant="info" className="ml-2">Admin Only</Badge>
        </h1>
        <p className="text-muted-foreground">Manage borrow requests and organizational oversight.</p>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
          <CardTitle>Equipment Requests</CardTitle>
          <div className="flex gap-2 bg-surface-200/50 p-1 rounded-lg border border-white/5 cursor-pointer">
             <button 
               className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === 'pending' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-white'}`}
               onClick={() => setFilter('pending')}
             >
               Pending Only
             </button>
             <button 
               className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${filter === 'all' ? 'bg-surface-100 text-white border border-white/10' : 'text-muted-foreground hover:text-white'}`}
               onClick={() => setFilter('all')}
             >
               All History
             </button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground bg-surface-200/30 rounded-lg border border-white/5 border-dashed">
              No {filter} requests found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User / Dept</TableHead>
                  <TableHead>Equipment</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx._id}>
                    <TableCell>
                      <div className="font-medium">{tx.borrower?.name}</div>
                      <div className="text-xs text-muted-foreground">{tx.borrower?.department || tx.borrower?.email}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{tx.equipment?.name}</div>
                      <div className="text-xs text-muted-foreground tracking-wider">{tx.equipment?.serialNumber}</div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate" title={tx.purpose}>
                      {tx.purpose}
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="text-muted-foreground">Req: {new Date(tx.createdAt).toLocaleDateString()}</div>
                      <div>Due: <span className="text-foreground font-medium">{new Date(tx.expectedReturn).toLocaleDateString()}</span></div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(tx.status)}
                    </TableCell>
                    <TableCell className="text-right">
                      {tx.status === 'pending' ? (
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="bg-success/10 text-success border-success/20 hover:bg-success hover:text-white"
                            onClick={() => handleAction(tx._id, 'approve')}
                          >
                            <Check className="h-4 w-4 mr-1" /> Approve
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive hover:text-white"
                            onClick={() => handleAction(tx._id, 'reject')}
                          >
                            <X className="h-4 w-4 mr-1" /> Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">Processed</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
