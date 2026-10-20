'use client';

import * as React from 'react';
import { INITIAL_EXPENSES, MockExpense } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { Search, Plus } from 'lucide-react';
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
      date: newExpense.date || '2026-10-19',
      vendorOrRecipient: newExpense.vendor || 'Local Vendor',
      invoiceOrReceiptRef:
        newExpense.receiptRef || `EXP-RCPT-${Math.floor(1000 + Math.random() * 9000)}`,
      recordedBy: 'Manager / Supervisor',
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
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER & ACTIONS ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">Workshop Expenses</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track operational overheads, premises lease, utility bills, and consumable supplies.
          </p>
        </div>

        <Button variant="accent" size="sm" onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          Record Workshop Expense
        </Button>
      </div>

      {/* ── SUMMARY BANNER ─────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="p-5 border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Total Operational Outflow
          </span>
          <h3 className="text-2xl font-black text-rose-600 mt-1">
            {formatPaise(totalExpensePaise)}
          </h3>
          <span className="text-[11px] text-slate-400">Recorded this billing period</span>
        </Card>

        <Card className="p-5 border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Premises & Utilities
          </span>
          <h3 className="text-xl font-bold text-[#1B2A4A] mt-1">
            {formatPaise(
              expenses
                .filter(
                  (e) => e.category === 'Workshop Rent' || e.category === 'Electricity & Utilities',
                )
                .reduce((acc, curr) => acc + curr.amountPaise, 0),
            )}
          </h3>
          <span className="text-[11px] text-slate-400">Fixed facility costs</span>
        </Card>

        <Card className="p-5 border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Tools & Consumables
          </span>
          <h3 className="text-xl font-bold text-[#1B2A4A] mt-1">
            {formatPaise(
              expenses
                .filter(
                  (e) =>
                    e.category === 'Consumables & Shop Supplies' ||
                    e.category === 'Equipment Maintenance',
                )
                .reduce((acc, curr) => acc + curr.amountPaise, 0),
            )}
          </h3>
          <span className="text-[11px] text-slate-400">Shop maintenance & supplies</span>
        </Card>
      </div>

      {/* ── FILTERS & SEARCH ───────────────────────────────── */}
      <Card className="p-4 border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <Input
              placeholder="Search expenses by title, vendor, or receipt reference..."
              className="pl-9 text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs"
            >
              <option value="ALL">All Expense Categories</option>
              <option value="Workshop Rent">Workshop Rent</option>
              <option value="Electricity & Utilities">Electricity & Utilities</option>
              <option value="Equipment Maintenance">Equipment Maintenance</option>
              <option value="Consumables & Shop Supplies">Consumables & Supplies</option>
              <option value="Vendor Invoices">Vendor Invoices</option>
              <option value="Staff Welfare">Staff Welfare</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* ── EXPENSES TABLE ────────────────────────────────── */}
      <Card className="border-slate-200">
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
                  <TableHead>Expense Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Vendor / Payee</TableHead>
                  <TableHead>Receipt / Voucher Ref</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Logged By</TableHead>
                  <TableHead className="text-right">Amount Outflow</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="font-bold text-xs text-slate-900">{e.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {e.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-700">{e.vendorOrRecipient}</TableCell>
                    <TableCell className="font-mono text-xs text-slate-500">
                      {e.invoiceOrReceiptRef}
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">{e.date}</TableCell>
                    <TableCell className="text-xs text-slate-400">{e.recordedBy}</TableCell>
                    <TableCell className="text-right font-mono font-bold text-xs text-rose-600">
                      {formatPaise(e.amountPaise)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ── RECORD EXPENSE MODAL ──────────────────────────── */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Record Workshop Expense"
        description="Log an operational expenditure or supplier disbursement"
      >
        <form onSubmit={handleRecordExpense} className="space-y-4">
          <div>
            <Label>Expense Title / Purpose *</Label>
            <Input
              required
              placeholder="e.g. Compressor oil & air filter maintenance"
              value={newExpense.title}
              onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Category</Label>
              <Select
                value={newExpense.category}
                onChange={(e) =>
                  setNewExpense({
                    ...newExpense,
                    category: e.target.value as MockExpense['category'],
                  })
                }
              >
                <option value="Workshop Rent">Workshop Rent</option>
                <option value="Electricity & Utilities">Electricity & Utilities</option>
                <option value="Equipment Maintenance">Equipment Maintenance</option>
                <option value="Consumables & Shop Supplies">Consumables & Shop Supplies</option>
                <option value="Vendor Invoices">Vendor Invoices</option>
                <option value="Staff Welfare">Staff Welfare</option>
              </Select>
            </div>
            <div>
              <Label>Amount (₹) *</Label>
              <Input
                type="number"
                required
                value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Vendor / Payee</Label>
              <Input
                placeholder="e.g. Apex Hardware Store"
                value={newExpense.vendor}
                onChange={(e) => setNewExpense({ ...newExpense, vendor: e.target.value })}
              />
            </div>
            <div>
              <Label>Receipt / Voucher Ref</Label>
              <Input
                placeholder="e.g. RCPT-44012"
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
              Save Expense Voucher
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
