'use client';

import * as React from 'react';
import { INITIAL_CUSTOMERS, MockCustomer } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { Search, Plus, Car } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';

export default function CustomersPage() {
  const [customers, setCustomers] = React.useState<MockCustomer[]>(INITIAL_CUSTOMERS);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [selectedCustomer, setSelectedCustomer] = React.useState<MockCustomer | null>(null);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const [newCustomer, setNewCustomer] = React.useState({
    name: '',
    phone: '',
    email: '',
  });

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const created: MockCustomer = {
      id: `cust-${Date.now()}`,
      name: newCustomer.name,
      phone: newCustomer.phone.startsWith('+91') ? newCustomer.phone : `+91 ${newCustomer.phone}`,
      email: newCustomer.email || 'customer@example.com',
      vehiclesCount: 1,
      totalSpentPaise: 0,
      lastVisit: new Date().toISOString().split('T')[0] || '2026-10-19',
      status: 'ACTIVE',
    };
    setCustomers([created, ...customers]);
    setIsAddModalOpen(false);
    setNewCustomer({ name: '', phone: '', email: '' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER & ACTIONS ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">Customer Directory</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage registered car owners, lifetime service history, and communication details.
          </p>
        </div>

        <Button variant="accent" size="sm" onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          Add Customer
        </Button>
      </div>

      {/* ── SEARCH CARD ───────────────────────────────────── */}
      <Card className="p-4 border-slate-200">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <Input
            placeholder="Search by customer name, phone number, or email..."
            className="pl-9 text-xs"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </Card>

      {/* ── CUSTOMERS TABLE ───────────────────────────────── */}
      <Card className="border-slate-200">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              title="No customers found"
              description="No customers matched your search query."
              actionLabel="Reset Search"
              onAction={() => setSearchQuery('')}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Contact Phone</TableHead>
                  <TableHead>Email Address</TableHead>
                  <TableHead>Vehicles Owned</TableHead>
                  <TableHead>Lifetime Spend</TableHead>
                  <TableHead>Last Visit</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="font-bold text-xs text-slate-900">{c.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-700">{c.phone}</TableCell>
                    <TableCell className="text-xs text-slate-500">{c.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        <Car className="w-3 h-3 mr-1 text-slate-500" />
                        {c.vehiclesCount} Vehicle{c.vehiclesCount > 1 ? 's' : ''}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-bold text-xs text-[#1B2A4A]">
                      {formatPaise(c.totalSpentPaise)}
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">{c.lastVisit}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelectedCustomer(c)}>
                        Profile
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ── CUSTOMER PROFILE MODAL ────────────────────────── */}
      {selectedCustomer && (
        <Modal
          isOpen={Boolean(selectedCustomer)}
          onClose={() => setSelectedCustomer(null)}
          title={`Customer: ${selectedCustomer.name}`}
          description="Customer profile and workshop transaction summary"
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Phone</span>
                <span className="font-mono text-sm font-bold text-slate-800">
                  {selectedCustomer.phone}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Email</span>
                <span className="text-sm font-medium text-slate-700">{selectedCustomer.email}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Vehicles
                </span>
                <span className="text-base font-black text-[#1B2A4A]">
                  {selectedCustomer.vehiclesCount}
                </span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Total Spend
                </span>
                <span className="text-base font-black text-emerald-700">
                  {formatPaise(selectedCustomer.totalSpentPaise)}
                </span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Last Visit
                </span>
                <span className="text-sm font-semibold text-slate-800">
                  {selectedCustomer.lastVisit}
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ── ADD CUSTOMER MODAL ────────────────────────────── */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Customer"
        description="Register a new vehicle owner in workshop directory"
      >
        <form onSubmit={handleCreateCustomer} className="space-y-4">
          <div>
            <Label>Full Name *</Label>
            <Input
              required
              placeholder="e.g. Anand Mahindra"
              value={newCustomer.name}
              onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
            />
          </div>
          <div>
            <Label>Mobile Number *</Label>
            <Input
              required
              placeholder="e.g. 98100 12345"
              value={newCustomer.phone}
              onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
            />
          </div>
          <div>
            <Label>Email Address (Optional)</Label>
            <Input
              type="email"
              placeholder="anand@example.com"
              value={newCustomer.email}
              onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Save Customer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
