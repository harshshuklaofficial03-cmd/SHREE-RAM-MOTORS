'use client';

import * as React from 'react';
import { INITIAL_INVOICES, MockInvoice } from '@/lib/mock-data';
import { WORKSHOP_CONFIG } from '@/lib/config';
import { formatPaise } from '@/lib/utils';
import { Search, Printer, CheckCircle2, Eye } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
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

export default function InvoicesPage() {
  const [invoices, setInvoices] = React.useState<MockInvoice[]>(INITIAL_INVOICES);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('ALL');
  const [selectedInvoice, setSelectedInvoice] = React.useState<MockInvoice | null>(null);

  const filtered = invoices.filter((i) => {
    const matchesSearch =
      i.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.jobCardNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || i.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const markAsPaid = (id: string) => {
    const updated = invoices.map((inv) =>
      inv.id === id ? { ...inv, status: 'PAID' as const } : inv,
    );
    setInvoices(updated);
    if (selectedInvoice && selectedInvoice.id === id) {
      setSelectedInvoice({ ...selectedInvoice, status: 'PAID' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER & ACTIONS ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">
            Estimates & Tax Invoices
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Generate GST compliant billing, monitor customer payments, and track account
            receivables.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="orange" className="text-xs font-mono">
            Standard GST 18% Applied
          </Badge>
        </div>
      </div>

      {/* ── SEARCH & FILTER ───────────────────────────────── */}
      <Card className="p-4 border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <Input
              placeholder="Search by invoice number, customer name, car registration plate..."
              className="pl-9 text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs"
            >
              <option value="ALL">All Invoices ({invoices.length})</option>
              <option value="PAID">Paid</option>
              <option value="SENT">Sent / Unpaid</option>
              <option value="DRAFT">Draft Estimate</option>
              <option value="OVERDUE">Overdue</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* ── INVOICES TABLE ────────────────────────────────── */}
      <Card className="border-slate-200">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              title="No invoices found"
              description="No tax invoices match your search or filter."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearchQuery('');
                setStatusFilter('ALL');
              }}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice No.</TableHead>
                  <TableHead>Customer & Vehicle</TableHead>
                  <TableHead>Linked Job Card</TableHead>
                  <TableHead>Date / Due</TableHead>
                  <TableHead>Taxable (Subtotal)</TableHead>
                  <TableHead>GST (18%)</TableHead>
                  <TableHead className="text-right">Grand Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-mono font-bold text-xs text-[#1B2A4A]">
                      {inv.invoiceNumber}
                    </TableCell>
                    <TableCell>
                      <span className="font-bold block text-xs text-slate-900">
                        {inv.customerName}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {inv.registrationNumber} ({inv.carModel})
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600">
                      {inv.jobCardNumber}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs block text-slate-800">{inv.issueDate}</span>
                      <span className="text-[10px] text-slate-400">Due: {inv.dueDate}</span>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-700">
                      {formatPaise(inv.subtotalPaise)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-500">
                      {formatPaise(inv.gstPaise)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-xs text-[#1B2A4A]">
                      {formatPaise(inv.totalAmountPaise)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          inv.status === 'PAID'
                            ? 'success'
                            : inv.status === 'SENT'
                              ? 'warning'
                              : inv.status === 'OVERDUE'
                                ? 'error'
                                : 'default'
                        }
                      >
                        {inv.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelectedInvoice(inv)}>
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Invoice
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ── PRINTABLE / VIEWABLE INVOICE MODAL ─────────────── */}
      {selectedInvoice && (
        <Modal
          isOpen={Boolean(selectedInvoice)}
          onClose={() => setSelectedInvoice(null)}
          title={`Tax Invoice: ${selectedInvoice.invoiceNumber}`}
          description={`Customer: ${selectedInvoice.customerName} • ${selectedInvoice.registrationNumber}`}
          maxWidth="2xl"
        >
          <div className="space-y-6 text-xs border border-slate-200 rounded-xl p-6 bg-white shadow-sm">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-black text-[#1B2A4A] tracking-tight">
                  SHREE RAM <span className="text-[#E8701A]">MOTORS</span>
                </h3>
                <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                  {WORKSHOP_CONFIG.address}
                </p>
                <p className="text-[11px] text-slate-500 font-mono">
                  Phone: {WORKSHOP_CONFIG.phone}
                </p>
                <p className="text-[11px] text-slate-600 font-mono font-semibold mt-1">
                  GSTIN: {WORKSHOP_CONFIG.gstin}
                </p>
              </div>

              <div className="text-right space-y-1">
                <Badge
                  variant={selectedInvoice.status === 'PAID' ? 'success' : 'warning'}
                  className="text-xs font-bold"
                >
                  {selectedInvoice.status}
                </Badge>
                <p className="font-mono font-bold text-sm text-[#1B2A4A] mt-1">
                  {selectedInvoice.invoiceNumber}
                </p>
                <p className="text-[11px] text-slate-500">Date: {selectedInvoice.issueDate}</p>
                <p className="text-[11px] text-slate-500">Due: {selectedInvoice.dueDate}</p>
              </div>
            </div>

            {/* Bill To */}
            <div className="grid grid-cols-2 gap-4 p-3 bg-slate-50 rounded-lg">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Bill To
                </span>
                <span className="font-bold text-slate-900 text-sm block">
                  {selectedInvoice.customerName}
                </span>
                <span className="text-slate-600 font-mono">{selectedInvoice.customerPhone}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Vehicle Serviced
                </span>
                <span className="font-bold text-slate-900 text-sm block">
                  {selectedInvoice.registrationNumber}
                </span>
                <span className="text-slate-600">{selectedInvoice.carModel}</span>
                <span className="text-[10px] text-slate-400 block font-mono">
                  Job Card Ref: {selectedInvoice.jobCardNumber}
                </span>
              </div>
            </div>

            {/* Calculations Table */}
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Value (Parts & Labor):</span>
                <span className="font-mono font-bold text-slate-800">
                  {formatPaise(selectedInvoice.subtotalPaise)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Central GST (CGST @ 9%):</span>
                <span className="font-mono text-slate-700">
                  {formatPaise(Math.round(selectedInvoice.gstPaise / 2))}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>State GST (SGST @ 9%):</span>
                <span className="font-mono text-slate-700">
                  {formatPaise(Math.round(selectedInvoice.gstPaise / 2))}
                </span>
              </div>
              {selectedInvoice.discountPaise > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Promotional Discount:</span>
                  <span className="font-mono">-{formatPaise(selectedInvoice.discountPaise)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black border-t border-slate-200 pt-3 text-[#1B2A4A]">
                <span>Total Amount Due (INR):</span>
                <span className="font-mono text-lg text-emerald-700">
                  {formatPaise(selectedInvoice.totalAmountPaise)}
                </span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5 mr-1.5" />
                Print / Save PDF
              </Button>

              {selectedInvoice.status !== 'PAID' && (
                <Button variant="accent" size="sm" onClick={() => markAsPaid(selectedInvoice.id)}>
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Mark as Paid
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
