'use client';

import * as React from 'react';
import { INITIAL_EXPENSES, MockExpense } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { Search, Plus, TrendingDown, Building2, Wrench } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select, Label } from '@/components/ui/input';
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
import { DashboardPageHeader, FilterBar, KpiCard } from '@/components/dashboard/dashboard-ui';

export default function ExpensesPage() {
  const [expenses, setExpenses] = React.useState<MockExpense[]>(INITIAL_EXPENSES);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);

  const totalExpensePaise = expenses.reduce((acc, curr) => acc + curr.amountPaise, 0);

  const filtered = expenses.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.vendorOrRecipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.invoiceOrReceiptRef.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'ALL' || e.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const [newExpense, setNewExpense] = React.useState({
    title: '',
    category: 'Consumables & Shop Supplies' as MockExpense['category'],
    amount: 2500,
    date: new Date().toISOString().split('T')[0],
    vendor: '',
    receiptRef: '',
  });

  const handleRecordExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const created: MockExpense = {
      id: `exp-${Date.now()}`,
      title: newExpense.title,
      category: newExpense.category,
      amountPaise: Number(newExpense.amount) * 100,
      date: newExpense.date || '2026-12-08',
      vendorOrRecipient: newExpense.vendor || 'Local Vendor',
      invoiceOrReceiptRef:
        newExpense.receiptRef || `EXP-RCPT-${Math.floor(1000 + Math.random() * 9000)}`,
      recordedBy: 'Supervisor',
    };
    setExpenses([created, ...expenses]);
    setIsAddModalOpen(false);
    setNewExpense({
      title: '',
      category: 'Consumables & Shop Supplies',
      amount: 2500,
      date: new Date().toISOString().split('T')[0],
      vendor: '',
      receiptRef: '',
    });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <DashboardPageHeader
        title="Workshop Expenses"
        description="Track facility overheads, utilities, equipment servicing, and consumable vouchers."
        actions={
          <Button variant="accent" size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Expense
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="Total Outflow"
          value={formatPaise(totalExpensePaise)}
          hint="Recorded vouchers"
          icon={TrendingDown}
          tone="danger"
        />
        <KpiCard
          label="Rent & Utilities"
          value={formatPaise(
            expenses
              .filter(
                (e) => e.category === 'Workshop Rent' || e.category === 'Electricity & Utilities',
              )
              .reduce((acc, curr) => acc + curr.amountPaise, 0),
          )}
          hint="Fixed overheads"
          icon={Building2}
        />
        <KpiCard
          label="Tools & Consumables"
          value={formatPaise(
            expenses
              .filter(
                (e) =>
                  e.category === 'Consumables & Shop Supplies' ||
                  e.category === 'Equipment Maintenance',
              )
              .reduce((acc, curr) => acc + curr.amountPaise, 0),
          )}
          hint="Shop supplies & maintenance"
          icon={Wrench}
        />
      </div>

      <FilterBar>
        <div className="sm:col-span-8 relative">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            aria-label="Search expenses"
            placeholder="Search by expense title, vendor, or voucher reference..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            aria-label="Filter by expense category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            <option value="Workshop Rent">Workshop Rent</option>
            <option value="Electricity & Utilities">Electricity &amp; Utilities</option>
            <option value="Equipment Maintenance">Equipment Maintenance</option>
            <option value="Consumables & Shop Supplies">Consumables &amp; Supplies</option>
            <option value="Vendor Invoices">Vendor Invoices</option>
            <option value="Staff Welfare">Staff Welfare</option>
          </Select>
        </div>
      </FilterBar>

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              title="No expenses found"
              description="No expense vouchers matched your search or category."
              actionLabel="Reset Filter"
              onAction={() => {
                setSearchQuery('');
                setCategoryFilter('ALL');
              }}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Vendor / Payee</TableHead>
                  <TableHead>Voucher Ref</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Recorded By</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="font-semibold text-[#111827]">{e.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{e.category}</Badge>
                    </TableCell>
                    <TableCell>{e.vendorOrRecipient}</TableCell>
                    <TableCell className="font-mono text-[#64748B]">
                      {e.invoiceOrReceiptRef}
                    </TableCell>
                    <TableCell className="text-[#64748B] whitespace-nowrap">{e.date}</TableCell>
                    <TableCell className="text-[#64748B]">{e.recordedBy}</TableCell>
                    <TableCell className="text-right font-mono font-bold text-red-700 tabular-nums whitespace-nowrap">
                      {formatPaise(e.amountPaise)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Record Workshop Expense"
        description="Log an operational expenditure or vendor voucher"
      >
        <form onSubmit={handleRecordExpense} className="space-y-4">
          <div>
            <Label htmlFor="exp-title">Expense Title *</Label>
            <Input
              id="exp-title"
              required
              placeholder="e.g. Compressor oil & air filter maintenance"
              value={newExpense.title}
              onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="exp-cat">Category</Label>
              <Select
                id="exp-cat"
                value={newExpense.category}
                onChange={(e) =>
                  setNewExpense({
                    ...newExpense,
                    category: e.target.value as MockExpense['category'],
                  })
                }
              >
                <option value="Workshop Rent">Workshop Rent</option>
                <option value="Electricity & Utilities">Electricity &amp; Utilities</option>
                <option value="Equipment Maintenance">Equipment Maintenance</option>
                <option value="Consumables & Shop Supplies">Consumables &amp; Shop Supplies</option>
                <option value="Vendor Invoices">Vendor Invoices</option>
                <option value="Staff Welfare">Staff Welfare</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="exp-amt">Amount (₹) *</Label>
              <Input
                id="exp-amt"
                type="number"
                required
                value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="exp-vendor">Vendor / Payee</Label>
              <Input
                id="exp-vendor"
                value={newExpense.vendor}
                onChange={(e) => setNewExpense({ ...newExpense, vendor: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="exp-ref">Receipt Reference</Label>
              <Input
                id="exp-ref"
                value={newExpense.receiptRef}
                onChange={(e) => setNewExpense({ ...newExpense, receiptRef: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Save Voucher
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
