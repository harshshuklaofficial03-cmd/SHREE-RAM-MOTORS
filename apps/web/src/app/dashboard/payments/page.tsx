'use client';

import * as React from 'react';
import { INITIAL_PAYMENTS, MockPayment, INITIAL_INVOICES } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { Search, Plus, Info } from 'lucide-react';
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

export default function PaymentsPage() {
  const [payments, setPayments] = React.useState<MockPayment[]>(INITIAL_PAYMENTS);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [methodFilter, setMethodFilter] = React.useState('ALL');
  const [isRecordModalOpen, setIsRecordModalOpen] = React.useState(false);

  const totalCollectedPaise = payments
    .filter((p) => p.status === 'SUCCESS')
    .reduce((acc, curr) => acc + curr.amountPaise, 0);

  const filtered = payments.filter((p) => {
    const matchesSearch =
      p.paymentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.transactionReference.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesMethod = methodFilter === 'ALL' || p.paymentMethod === methodFilter;

    return matchesSearch && matchesMethod;
  });

  const [newPayment, setNewPayment] = React.useState({
    invoiceNumber: INITIAL_INVOICES[0]!.invoiceNumber,
    customerName: INITIAL_INVOICES[0]!.customerName,
    amount: 5000,
    method: 'UPI' as MockPayment['paymentMethod'],
    reference: 'UPI/2610190001/GPay',
  });

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const created: MockPayment = {
      id: `pmt-${Date.now()}`,
      paymentId: `SRM-PAY-${Math.floor(8000 + Math.random() * 1999)}`,
      invoiceNumber: newPayment.invoiceNumber,
      customerName: newPayment.customerName,
      amountPaise: Number(newPayment.amount) * 100,
      paymentMethod: newPayment.method,
      transactionReference: newPayment.reference,
      status: 'SUCCESS',
      paidAt: new Date().toISOString(),
    };
    setPayments([created, ...payments]);
    setIsRecordModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER & ACTIONS ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">
            Payments & Settlement Ledger
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Reconcile payments collected via UPI, Cash, POS Cards, and Net Banking.
          </p>
        </div>

        <Button variant="accent" size="sm" onClick={() => setIsRecordModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          Record Workshop Payment
        </Button>
      </div>

      {/* ── GATEWAY NOTICE BANNER ─────────────────────────── */}
      <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs flex items-start gap-3">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <span className="font-bold block">Payment Gateway Status: Manual & POS Recording</span>
          <p className="text-[11px] text-blue-700 leading-relaxed">
            Per roadmap, direct Razorpay SDK payment processing is scheduled for Phase 5. The
            dashboard currently manages offline cash, customer UPI QR transfers, and workshop credit
            card terminal payments.
          </p>
        </div>
      </div>

      {/* ── TOTAL METRIC CARDS ────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="p-5 border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Total Collected Funds
          </span>
          <h3 className="text-2xl font-black text-emerald-700 mt-1">
            {formatPaise(totalCollectedPaise)}
          </h3>
          <span className="text-[11px] text-slate-400">All successful settlements</span>
        </Card>

        <Card className="p-5 border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            UPI Settlements
          </span>
          <h3 className="text-xl font-bold text-[#1B2A4A] mt-1">
            {payments.filter((p) => p.paymentMethod === 'UPI').length} Transactions
          </h3>
          <span className="text-[11px] text-slate-400">BHIM, PhonePe, Google Pay</span>
        </Card>

        <Card className="p-5 border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Card & POS Swipes
          </span>
          <h3 className="text-xl font-bold text-[#1B2A4A] mt-1">
            {payments.filter((p) => p.paymentMethod === 'CARD').length} Transactions
          </h3>
          <span className="text-[11px] text-slate-400">Chip & contactless payments</span>
        </Card>
      </div>

      {/* ── FILTERS & SEARCH ───────────────────────────────── */}
      <Card className="p-4 border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <Input
              placeholder="Search by Payment ID, Invoice reference, customer name, transaction code..."
              className="pl-9 text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="text-xs"
            >
              <option value="ALL">All Payment Methods</option>
              <option value="UPI">UPI (Google Pay / PhonePe)</option>
              <option value="CARD">Credit / Debit Card</option>
              <option value="CASH">Cash at Counter</option>
              <option value="NET_BANKING">Net Banking (IMPS/NEFT)</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* ── PAYMENTS TABLE ────────────────────────────────── */}
      <Card className="border-slate-200">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              title="No payments found"
              description="No transaction records match your search."
              actionLabel="Clear Search"
              onAction={() => {
                setSearchQuery('');
                setMethodFilter('ALL');
              }}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payment Ref</TableHead>
                  <TableHead>Invoice No.</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Transaction / UTR Reference</TableHead>
                  <TableHead className="text-right">Amount Settled</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono font-bold text-xs text-[#1B2A4A]">
                      {p.paymentId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-700">
                      {p.invoiceNumber}
                    </TableCell>
                    <TableCell className="font-semibold text-xs text-slate-900">
                      {p.customerName}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs font-semibold">
                        {p.paymentMethod}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-500">
                      {p.transactionReference}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-xs text-emerald-700">
                      {formatPaise(p.amountPaise)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="success">Completed</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-400">
                      {p.paidAt.split('T')[0]}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ── RECORD PAYMENT MODAL ──────────────────────────── */}
      <Modal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        title="Record Customer Payment"
        description="Log an offline cash, card swipe, or UPI payment against an invoice"
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Select Invoice *</Label>
              <Select
                value={newPayment.invoiceNumber}
                onChange={(e) => {
                  const inv = INITIAL_INVOICES.find((i) => i.invoiceNumber === e.target.value);
                  setNewPayment({
                    ...newPayment,
                    invoiceNumber: e.target.value,
                    customerName: inv ? inv.customerName : newPayment.customerName,
                  });
                }}
              >
                {INITIAL_INVOICES.map((i) => (
                  <option key={i.id} value={i.invoiceNumber}>
                    {i.invoiceNumber} — {i.customerName}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Customer Name</Label>
              <Input
                required
                value={newPayment.customerName}
                onChange={(e) => setNewPayment({ ...newPayment, customerName: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Amount Settled (₹) *</Label>
              <Input
                type="number"
                required
                value={newPayment.amount}
                onChange={(e) => setNewPayment({ ...newPayment, amount: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>Payment Mode *</Label>
              <Select
                value={newPayment.method}
                onChange={(e) =>
                  setNewPayment({
                    ...newPayment,
                    method: e.target.value as MockPayment['paymentMethod'],
                  })
                }
              >
                <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                <option value="CASH">Cash at Reception</option>
                <option value="CARD">Debit / Credit Card Terminal</option>
                <option value="NET_BANKING">Net Banking / NEFT</option>
              </Select>
            </div>
          </div>

          <div>
            <Label>Transaction UTR / Receipt Ref *</Label>
            <Input
              required
              placeholder="e.g. UPI/2610190001/HDFC or Cash Receipt #"
              value={newPayment.reference}
              onChange={(e) => setNewPayment({ ...newPayment, reference: e.target.value })}
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsRecordModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Save Payment Record
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
