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
import { DashboardPageHeader, FilterBar } from '@/components/dashboard/dashboard-ui';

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
      email: newCustomer.email || '—',
      vehiclesCount: 1,
      totalSpentPaise: 0,
      lastVisit: new Date().toISOString().split('T')[0] || '2026-12-08',
      status: 'ACTIVE',
    };
    setCustomers([created, ...customers]);
    setIsAddModalOpen(false);
    setNewCustomer({ name: '', phone: '', email: '' });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <DashboardPageHeader
        title="Customers"
        description="Vehicle owners, contact records, and workshop spend history."
        actions={
          <Button variant="accent" size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Customer
          </Button>
        }
      />

      <FilterBar>
        <div className="sm:col-span-12 relative">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            aria-label="Search customers"
            placeholder="Search by customer name, phone number, or email..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </FilterBar>

      <Card>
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
                  <TableHead>Customer</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Vehicles</TableHead>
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
                        <span className="w-7 h-7 rounded bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] font-bold text-[11px] flex items-center justify-center shrink-0">
                          {c.name.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="font-semibold text-[#111827]">{c.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono whitespace-nowrap">{c.phone}</TableCell>
                    <TableCell className="text-[#64748B]">{c.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        <Car className="w-3 h-3 mr-1 text-[#64748B]" aria-hidden="true" />
                        {c.vehiclesCount}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono font-bold text-[#0F172A] tabular-nums">
                      {formatPaise(c.totalSpentPaise)}
                    </TableCell>
                    <TableCell className="text-[#64748B] whitespace-nowrap">
                      {c.lastVisit}
                    </TableCell>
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

      {selectedCustomer && (
        <Modal
          isOpen={Boolean(selectedCustomer)}
          onClose={() => setSelectedCustomer(null)}
          title={selectedCustomer.name}
          description="Customer contact and workshop transaction summary"
        >
          <div className="space-y-4 text-xs">
            <dl className="p-4 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-[#64748B]">Phone</dt>
                <dd className="font-mono font-bold text-sm text-[#0F172A] mt-0.5">
                  {selectedCustomer.phone}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Email</dt>
                <dd className="font-medium text-sm text-[#111827] mt-0.5">
                  {selectedCustomer.email}
                </dd>
              </div>
            </dl>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-md border border-[#E2E8F0]">
                <span className="text-[#64748B] block">Vehicles</span>
                <span className="text-base font-bold text-[#0F172A] tabular-nums">
                  {selectedCustomer.vehiclesCount}
                </span>
              </div>
              <div className="p-3 rounded-md border border-[#E2E8F0]">
                <span className="text-[#64748B] block">Total Spend</span>
                <span className="text-base font-bold text-emerald-700 tabular-nums">
                  {formatPaise(selectedCustomer.totalSpentPaise)}
                </span>
              </div>
              <div className="p-3 rounded-md border border-[#E2E8F0]">
                <span className="text-[#64748B] block">Last Visit</span>
                <span className="text-sm font-semibold text-[#111827]">
                  {selectedCustomer.lastVisit}
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Customer"
        description="Register a new vehicle owner"
      >
        <form onSubmit={handleCreateCustomer} className="space-y-4">
          <div>
            <Label htmlFor="cust-add-name">Full Name *</Label>
            <Input
              id="cust-add-name"
              required
              placeholder="e.g. Anand Singh"
              value={newCustomer.name}
              onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="cust-add-phone">Mobile Number *</Label>
            <Input
              id="cust-add-phone"
              type="tel"
              required
              placeholder="e.g. 98100 12345"
              value={newCustomer.phone}
              onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="cust-add-email">Email (Optional)</Label>
            <Input
              id="cust-add-email"
              type="email"
              placeholder="customer@example.com"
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
