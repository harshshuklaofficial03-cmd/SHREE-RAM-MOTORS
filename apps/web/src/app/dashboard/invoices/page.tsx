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
import { DashboardPageHeader, FilterBar } from '@/components/dashboard/dashboard-ui';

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
    <div className="space-y-5 animate-fade-in">
      <DashboardPageHeader
        title="Estimates & Tax Invoices"
        description="GST-compliant billing summaries linked to completed workshop job cards."
        badge={<Badge variant="orange">GST 18% (CGST 9% + SGST 9%)</Badge>}
      />

      <FilterBar>
        <div className="sm:col-span-8 relative">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            aria-label="Search invoices"
            placeholder="Search by invoice number, customer, registration, or job card..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            aria-label="Filter invoices by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Invoices ({invoices.length})</option>
            <option value="PAID">Paid</option>
            <option value="SENT">Sent / Unpaid</option>
            <option value="DRAFT">Draft Estimate</option>
            <option value="OVERDUE">Overdue</option>
          </Select>
        </div>
      </FilterBar>

      <Card>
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
                  <TableHead>Customer &amp; Vehicle</TableHead>
                  <TableHead>Job Card</TableHead>
                  <TableHead>Issue / Due</TableHead>
                  <TableHead className="text-right">Taxable</TableHead>
                  <TableHead className="text-right">GST (18%)</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-mono font-bold text-[#0F172A] whitespace-nowrap">
                      {inv.invoiceNumber}
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold block text-[#111827]">
                        {inv.customerName}
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        {inv.registrationNumber} ({inv.carModel})
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-[#64748B] whitespace-nowrap">
                      {inv.jobCardNumber}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className="block text-[#111827]">{inv.issueDate}</span>
                      <span className="text-[11px] text-[#64748B]">Due {inv.dueDate}</span>
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatPaise(inv.subtotalPaise)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-[#64748B] tabular-nums">
                      {formatPaise(inv.gstPaise)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-[#0F172A] tabular-nums">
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
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {selectedInvoice && (
        <Modal
          isOpen={Boolean(selectedInvoice)}
          onClose={() => setSelectedInvoice(null)}
          title={`Tax Invoice: ${selectedInvoice.invoiceNumber}`}
          description={`${selectedInvoice.customerName} · ${selectedInvoice.registrationNumber}`}
          maxWidth="2xl"
        >
          <div className="space-y-5 text-xs border border-[#E2E8F0] rounded-md p-5 bg-white">
            <div className="flex flex-wrap justify-between items-start gap-4 border-b border-[#E2E8F0] pb-4">
              <div>
                <h3 className="font-heading text-base font-extrabold text-[#0F172A]">
                  SHREE RAM MOTORS
                </h3>
                <p className="text-[11px] text-[#64748B] mt-0.5 max-w-sm">
                  {WORKSHOP_CONFIG.address}
                </p>
                {WORKSHOP_CONFIG.hasVerifiedPhone && (
                  <p className="text-[11px] text-[#64748B] font-mono">
                    Phone: {WORKSHOP_CONFIG.phone}
                  </p>
                )}
                {WORKSHOP_CONFIG.hasVerifiedGstin && (
                  <p className="text-[11px] text-[#111827] font-mono font-semibold mt-0.5">
                    GSTIN: {WORKSHOP_CONFIG.gstin}
                  </p>
                )}
              </div>

              <div className="sm:text-right space-y-1">
                <Badge variant={selectedInvoice.status === 'PAID' ? 'success' : 'warning'}>
                  {selectedInvoice.status}
                </Badge>
                <p className="font-mono font-bold text-sm text-[#0F172A]">
                  {selectedInvoice.invoiceNumber}
                </p>
                <p className="text-[11px] text-[#64748B]">Issued: {selectedInvoice.issueDate}</p>
                <p className="text-[11px] text-[#64748B]">Due: {selectedInvoice.dueDate}</p>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0]">
              <div>
                <dt className="text-[#64748B]">Bill To</dt>
                <dd className="font-bold text-[#0F172A] text-sm mt-0.5">
                  {selectedInvoice.customerName}
                </dd>
                <dd className="font-mono text-[#64748B]">{selectedInvoice.customerPhone}</dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Vehicle</dt>
                <dd className="font-mono font-bold text-[#0F172A] text-sm mt-0.5">
                  {selectedInvoice.registrationNumber}
                </dd>
                <dd className="text-[#64748B]">{selectedInvoice.carModel}</dd>
                <dd className="text-[11px] text-[#64748B] font-mono">
                  Ref: {selectedInvoice.jobCardNumber}
                </dd>
              </div>
            </dl>

            <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
              <div className="flex justify-between text-[#64748B]">
                <span>Taxable Value</span>
                <span className="font-mono font-semibold text-[#111827] tabular-nums">
                  {formatPaise(selectedInvoice.subtotalPaise)}
                </span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>CGST (9%)</span>
                <span className="font-mono tabular-nums">
                  {formatPaise(Math.round(selectedInvoice.gstPaise / 2))}
                </span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>SGST (9%)</span>
                <span className="font-mono tabular-nums">
                  {formatPaise(Math.round(selectedInvoice.gstPaise / 2))}
                </span>
              </div>
              {selectedInvoice.discountPaise > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">
                    -{formatPaise(selectedInvoice.discountPaise)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold border-t border-[#E2E8F0] pt-3 text-[#0F172A]">
                <span>Total Amount (INR)</span>
                <span className="font-mono text-base text-emerald-700 tabular-nums">
                  {formatPaise(selectedInvoice.totalAmountPaise)}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
              <Button variant="outline" size="sm" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Print / Save PDF
              </Button>
              {selectedInvoice.status !== 'PAID' && (
                <Button variant="accent" size="sm" onClick={() => markAsPaid(selectedInvoice.id)}>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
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
