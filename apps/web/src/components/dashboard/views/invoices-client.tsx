'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Plus, Receipt, ShieldAlert, XCircle } from 'lucide-react';
import { DashboardPageHeader, FilterBar } from '@/components/dashboard/dashboard-ui';
import { useRole } from '@/components/dashboard/role-context';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDate, formatPaise } from '@/lib/utils';
import type { MockInvoice } from '@/lib/mock-data';

interface DiscountPolicyInfo {
  managerMaxDiscountPercent: number;
  managerMaxDiscountPaise: number;
  gstEnabled: boolean;
  gstRatePercent: number;
}

export function InvoicesClient() {
  const { isAdmin } = useRole();
  const [invoices, setInvoices] = useState<MockInvoice[]>([]);
  const [policy, setPolicy] = useState<DiscountPolicyInfo>({
    managerMaxDiscountPercent: 10,
    managerMaxDiscountPaise: 100000,
    gstEnabled: true,
    gstRatePercent: 18,
  });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    jobCardNumber: 'SRM-JC-2026-091',
    customerName: '',
    customerPhone: '',
    registrationNumber: '',
    carModel: '',
    subtotalRupees: '5000',
    discountRupees: '0',
  });

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter !== 'ALL' ? `?status=${statusFilter}` : '';
      const res = await fetch(`/api/dashboard/invoices${qs}`, { cache: 'no-store' });
      const json = await res.json();
      if (res.ok && json.success) {
        setInvoices(json.data.items);
        if (json.data.discountPolicy) setPolicy(json.data.discountPolicy);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  const subtotalPaise = Math.round((Number(form.subtotalRupees) || 0) * 100);
  const discountPaise = Math.round((Number(form.discountRupees) || 0) * 100);
  const exceedsManagerCap =
    !isAdmin &&
    discountPaise > 0 &&
    (discountPaise > policy.managerMaxDiscountPaise ||
      (subtotalPaise > 0 &&
        (discountPaise / subtotalPaise) * 100 > policy.managerMaxDiscountPercent));

  const handleCreateInvoice = async (e: React.FormEvent, submitForApproval = false) => {
    e.preventDefault();
    setFeedback('');
    const res = await fetch('/api/dashboard/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobCardNumber: form.jobCardNumber,
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        registrationNumber: form.registrationNumber,
        carModel: form.carModel,
        subtotalPaise,
        discountPaise,
        submitForApproval,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setFeedback(json.error?.message || 'Unable to generate invoice');
    } else {
      setFeedback(
        json.data.approvalRequired
          ? `Created draft ${json.data.invoice.invoiceNumber}. Discount request queued for Admin approval.`
          : `Issued GST invoice ${json.data.invoice.invoiceNumber}.`,
      );
      setModalOpen(false);
      loadInvoices();
    }
  };

  const handleDiscountDecision = async (
    id: string,
    action: 'APPROVE_DISCOUNT' | 'REJECT_DISCOUNT',
  ) => {
    setFeedback('');
    const res = await fetch('/api/dashboard/invoices', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setFeedback(
        action === 'APPROVE_DISCOUNT'
          ? `Approved discount on ${json.data.invoiceNumber}.`
          : `Rejected discount request on ${json.data.invoiceNumber}.`,
      );
      loadInvoices();
    }
  };

  return (
    <div className="space-y-5">
      <DashboardPageHeader
        title="Billing & GST Invoices"
        description={
          isAdmin
            ? 'Issue GST invoices, review counter billing, and approve or reject Manager discount requests above policy thresholds.'
            : `Generate GST invoices and apply counter discounts within Admin limit (${policy.managerMaxDiscountPercent}% or ${formatPaise(
                policy.managerMaxDiscountPaise,
              )} max).`
        }
        actions={
          <Button variant="accent" size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Generate GST Invoice
          </Button>
        }
      />

      {feedback && (
        <div className="rounded-md border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-medium text-[#0F172A]">
          {feedback}
        </div>
      )}

      <FilterBar>
        <div className="sm:col-span-4">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="ALL">All Invoices</option>
            <option value="DRAFT">Draft</option>
            <option value="SENT">Sent / Awaiting Payment</option>
            <option value="PAID">Paid</option>
            <option value="PENDING_DISCOUNT">Pending Discount Approval</option>
          </Select>
        </div>
        <div className="sm:col-span-8 flex items-center justify-end text-xs text-[#64748B]">
          Active Policy: GST {policy.gstEnabled ? `${policy.gstRatePercent}%` : 'Disabled'} • Manager
          Discount Limit: {policy.managerMaxDiscountPercent}% / {formatPaise(policy.managerMaxDiscountPaise)}
        </div>
      </FilterBar>

      <Card>
        {loading ? (
          <div className="p-8 text-center text-xs text-[#64748B]">Loading invoices...</div>
        ) : invoices.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No matching invoices"
            description="Generate an itemized GST invoice for a completed job card."
            actionLabel="Generate GST Invoice"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice &amp; Job Card</TableHead>
                <TableHead>Customer &amp; Vehicle</TableHead>
                <TableHead>Subtotal &amp; GST</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Grand Total</TableHead>
                <TableHead>Status</TableHead>
                {isAdmin && <TableHead className="text-right">Approval</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell>
                    <div className="font-mono font-bold text-[#0F172A]">{inv.invoiceNumber}</div>
                    <div className="text-[11px] text-[#64748B]">
                      {inv.jobCardNumber} • {formatDate(inv.issueDate)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-[#0F172A]">{inv.customerName}</div>
                    <div className="text-[11px] text-[#64748B]">
                      {inv.registrationNumber} • {inv.carModel}
                    </div>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    <div>{formatPaise(inv.subtotalPaise)}</div>
                    <div className="text-[11px] text-[#64748B]">
                      + {formatPaise(inv.gstPaise)} GST
                    </div>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    <div>{formatPaise(inv.discountPaise)}</div>
                    {inv.discountApprovalStatus === 'pending' && (
                      <Badge variant="warning" className="mt-1">
                        Req: {formatPaise(inv.requestedDiscountPaise || 0)}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="font-bold text-[#0F172A] tabular-nums">
                    {formatPaise(inv.totalAmountPaise)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        inv.status === 'PAID'
                          ? 'success'
                          : inv.status === 'OVERDUE'
                            ? 'error'
                            : inv.status === 'SENT'
                              ? 'info'
                              : 'outline'
                      }
                    >
                      {inv.status}
                    </Badge>
                  </TableCell>
                  {isAdmin && (
                    <TableCell className="text-right">
                      {inv.discountApprovalStatus === 'pending' ? (
                        <div className="flex justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="accent"
                            onClick={() => handleDiscountDecision(inv.id, 'APPROVE_DISCOUNT')}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDiscountDecision(inv.id, 'REJECT_DISCOUNT')}
                          >
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#94A3B8]">—</span>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Generate Itemized GST Invoice"
        description={`Discounts above ${policy.managerMaxDiscountPercent}% or ${formatPaise(
          policy.managerMaxDiscountPaise,
        )} require Admin approval before applying.`}
      >
        <form onSubmit={(e) => handleCreateInvoice(e, exceedsManagerCap)} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="inv-jc">Job Card Number</Label>
              <Input
                id="inv-jc"
                value={form.jobCardNumber}
                onChange={(e) => setForm({ ...form, jobCardNumber: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="inv-reg">Registration Number *</Label>
              <Input
                id="inv-reg"
                required
                value={form.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="inv-cust">Customer Name *</Label>
              <Input
                id="inv-cust"
                required
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="inv-model">Vehicle Model</Label>
              <Input
                id="inv-model"
                value={form.carModel}
                onChange={(e) => setForm({ ...form, carModel: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="inv-sub">Taxable Subtotal (₹) *</Label>
              <Input
                id="inv-sub"
                type="number"
                min={1}
                required
                value={form.subtotalRupees}
                onChange={(e) => setForm({ ...form, subtotalRupees: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="inv-disc">Discount Amount (₹)</Label>
              <Input
                id="inv-disc"
                type="number"
                min={0}
                value={form.discountRupees}
                onChange={(e) => setForm({ ...form, discountRupees: e.target.value })}
              />
            </div>
          </div>

          {exceedsManagerCap && (
            <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <ShieldAlert className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Requested discount exceeds your Manager limit ({policy.managerMaxDiscountPercent}%
                / {formatPaise(policy.managerMaxDiscountPaise)}). Submitting this form saves a Draft
                and sends the discount to the Admin for approval.
              </span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              {exceedsManagerCap ? 'Request Admin Discount Approval' : 'Issue GST Invoice'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
