'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import api from '@/lib/api';

export default function RequestsPage() {
  const searchParams = useSearchParams();
  const eqIdFromUrl = searchParams.get('equipmentId');

  const [requests, setRequests] = useState<any[]>([]);
  const [equipmentList, setEquipmentList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(!!eqIdFromUrl);
  const [formData, setFormData] = useState({
    equipmentId: eqIdFromUrl || '',
    expectedReturn: '',
    purpose: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [reqRes, eqRes] = await Promise.all([
        api.get('/transactions'),
        api.get('/equipment?status=available')
      ]);
      setRequests(reqRes.data.data);
      setEquipmentList(eqRes.data.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (id: string) => {
    try {
      await api.put(`/transactions/${id}/return`, { condition: 'good' });
      toast.success('Equipment returned successfully');
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to return equipment');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/transactions/borrow', {
        equipmentId: formData.equipmentId,
        expectedReturn: formData.expectedReturn,
        purpose: formData.purpose
      });
      toast.success('Borrow request submitted');
      setIsModalOpen(false);
      setFormData({ equipmentId: '', expectedReturn: '', purpose: '' });
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="warning">Pending Approval</Badge>;
      case 'approved': return <Badge variant="success">Active (Borrowed)</Badge>;
      case 'rejected': return <Badge variant="danger">Rejected</Badge>;
      case 'returned': return <Badge variant="default">Returned</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Requests</h1>
          <p className="text-muted-foreground">Track your borrow requests and active equipment.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="shrink-0 flex gap-2">
          <Plus className="h-4 w-4" /> New Request
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Request History</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              You haven't made any requests yet. Click "New Request" to borrow equipment.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Equipment</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Expected Return</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requests.map((req) => (
                  <TableRow key={req._id}>
                    <TableCell className="font-medium">
                      {req.equipment?.name || 'Unknown'}
                      <div className="text-xs text-muted-foreground">{req.equipment?.serialNumber}</div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate" title={req.purpose}>
                      {req.purpose}
                    </TableCell>
                    <TableCell>
                      {new Date(req.expectedReturn).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(req.status)}
                    </TableCell>
                    <TableCell className="text-right">
                      {req.status === 'approved' && (
                        <Button size="sm" onClick={() => handleReturn(req._id)}>
                          Return
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title="Request Equipment"
        description="Select available equipment to request to borrow."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-foreground/90">Equipment</label>
            <select
              required
              className="flex h-10 w-full rounded-md border border-input bg-surface-100/50 px-3 py-2 text-sm text-foreground/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={formData.equipmentId}
              onChange={(e) => setFormData({ ...formData, equipmentId: e.target.value })}
            >
              <option value="" disabled>Select equipment...</option>
              {equipmentList.map(eq => (
                <option key={eq._id} value={eq._id}>{eq.name} ({eq.serialNumber || 'No SN'})</option>
              ))}
            </select>
          </div>
          
          <Input 
            required
            type="date" 
            label="Expected Return Date" 
            value={formData.expectedReturn}
            onChange={(e) => setFormData({ ...formData, expectedReturn: e.target.value })}
            min={new Date().toISOString().split('T')[0]}
          />

          <div className="space-y-2">
            <label className="text-sm font-medium leading-none text-foreground/90">Purpose / Reason</label>
            <textarea
              required
              className="flex min-h-[80px] w-full rounded-md border border-input bg-surface-100/50 px-3 py-2 text-sm text-foreground/90 focus:outline-none focus:ring-2 focus:ring-ring resize-none"
              placeholder="Why do you need this equipment?"
              value={formData.purpose}
              onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
            />
          </div>

          <div className="pt-4 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting}>
              Submit Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
