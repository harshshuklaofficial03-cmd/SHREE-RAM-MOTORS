'use client';

import * as React from 'react';
import { INITIAL_PAYMENTS, MockPayment, INITIAL_INVOICES } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { Search, Plus, IndianRupee, Smartphone, CreditCard } from 'lucide-react';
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
    <div className="space-y-5 animate-fade-in">
      <DashboardPageHeader
        title="Payments & Settlements"
        description="Reconcile workshop collections across UPI, cash counter, card terminals, and bank transfers."
        actions={
          <Button variant="accent" size="sm" onClick={() => setIsRecordModalOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Record Payment
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="Total Collected"
          value={formatPaise(totalCollectedPaise)}
          hint="Settled transactions"
          icon={IndianRupee}
          tone="success"
        />
        <KpiCard
          label="UPI Transfers"
          value={`${payments.filter((p) => p.paymentMethod === 'UPI').length} Txns`}
          hint="QR & UPI apps"
          icon={Smartphone}
        />
        <KpiCard
          label="Card Swipes"
          value={`${payments.filter((p) => p.paymentMethod === 'CARD').length} Txns`}
          hint="POS terminal"
          icon={CreditCard}
        />
      </div>

      <FilterBar>
        <div className="sm:col-span-8 relative">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            aria-label="Search payments"
            placeholder="Search by Payment ID, Invoice, customer, or UTR reference..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            aria-label="Filter by payment method"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
          >
            <option value="ALL">All Methods</option>
            <option value="UPI">UPI</option>
            <option value="CARD">Card</option>
            <option value="CASH">Cash</option>
            <option value="NET_BANKING">Net Banking</option>
          </Select>
        </div>
      </FilterBar>

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              title="No payments found"
              description="No transaction records match your search."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearchQuery('');
                setMethodFilter('ALL');
              }}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payment ID</TableHead>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>UTR / Reference</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono font-bold text-[#0F172A] whitespace-nowrap">
                      {p.paymentId}
                    </TableCell>
                    <TableCell className="font-mono whitespace-nowrap">
                      {p.invoiceNumber}
                    </TableCell>
                    <TableCell className="font-semibold text-[#111827]">{p.customerName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{p.paymentMethod}</Badge>
                    </TableCell>
                    <TableCell className="font-mono text-[#64748B]">
                      {p.transactionReference}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-emerald-700 tabular-nums whitespace-nowrap">
                      {formatPaise(p.amountPaise)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="success">Settled</Badge>
                    </TableCell>
                    <TableCell className="text-[#64748B] whitespace-nowrap">
                      {p.paidAt.split('T')[0]}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        title="Record Payment"
        description="Log a cash, UPI, or POS card settlement against an invoice"
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="pmt-inv">Invoice *</Label>
              <Select
                id="pmt-inv"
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
              <Label htmlFor="pmt-cust">Customer Name *</Label>
              <Input
                id="pmt-cust"
                required
                value={newPayment.customerName}
                onChange={(e) => setNewPayment({ ...newPayment, customerName: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="pmt-amt">Amount (₹) *</Label>
              <Input
                id="pmt-amt"
                type="number"
                required
                value={newPayment.amount}
                onChange={(e) => setNewPayment({ ...newPayment, amount: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="pmt-mode">Payment Mode *</Label>
              <Select
                id="pmt-mode"
                value={newPayment.method}
                onChange={(e) =>
                  setNewPayment({
                    ...newPayment,
                    method: e.target.value as MockPayment['paymentMethod'],
                  })
                }
              >
                <option value="UPI">UPI</option>
                <option value="CASH">Cash</option>
                <option value="CARD">Card Terminal</option>
                <option value="NET_BANKING">Net Banking</option>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="pmt-ref">Transaction / Receipt Reference *</Label>
            <Input
              id="pmt-ref"
              required
              value={newPayment.reference}
              onChange={(e) => setNewPayment({ ...newPayment, reference: e.target.value })}
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsRecordModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Save Payment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
