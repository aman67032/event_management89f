'use client';

import { useEffect, useState } from 'react';
import { Plus, Search, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { useAuth } from '@/hooks/useAuth';
import api from '@/lib/api';
import Link from 'next/link';

export default function EquipmentPage() {
  const { user } = useAuth();
  const [equipment, setEquipment] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/equipment?search=${search}`);
      if (res.data.success) {
        setEquipment(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load equipment');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search
    const timer = setTimeout(() => {
      fetchEquipment();
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available': return <Badge variant="success">Available</Badge>;
      case 'borrowed': return <Badge variant="warning">Borrowed</Badge>;
      case 'damaged': return <Badge variant="danger">Damaged</Badge>;
      case 'maintenance': return <Badge variant="info">Maintenance</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Equipment Directory</h1>
          <p className="text-muted-foreground">Manage and track all organizational assets.</p>
        </div>
        {user?.role === 'admin' && (
          <Button className="shrink-0 flex gap-2">
            <Plus className="h-4 w-4" /> Add Equipment
          </Button>
        )}
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4">
          <CardDescription>
            Showing {equipment.length} items
          </CardDescription>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search by name or serial..." 
              className="pl-9 bg-surface-200/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : equipment.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              No equipment found matching your criteria.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>S/N</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {equipment.map((item) => (
                  <TableRow key={item._id}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span>{item.name}</span>
                        <span className="text-xs text-muted-foreground">{item.condition} condition</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="default" className="text-xs bg-surface-200">
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {item.serialNumber || 'N/A'}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(item.status)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {item.status === 'available' && (
                          <Link href={`/requests?equipmentId=${item._id}`}>
                            <Button variant="outline" size="sm" className="h-8">
                              Request
                            </Button>
                          </Link>
                        )}
                        {user?.role === 'admin' && (
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="View QR">
                            <QrCode className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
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
