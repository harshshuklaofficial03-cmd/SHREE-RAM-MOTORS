'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Wrench } from 'lucide-react';
import { DashboardPageHeader, FilterBar } from '@/components/dashboard/dashboard-ui';
import { useRole } from '@/components/dashboard/role-context';
import { PERMISSIONS } from '@/lib/auth/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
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
import { formatPaise } from '@/lib/utils';
import type { InternalMechanic, MockJobCard } from '@/lib/mock-data';
import type { InventoryItemDto } from '@/lib/auth/redaction';

const JOB_STATUSES: MockJobCard['status'][] = [
  'DRAFT',
  'INSPECTION',
  'IN_PROGRESS',
  'WAITING_PARTS',
  'QUALITY_CHECK',
  'READY_FOR_DELIVERY',
  'COMPLETED',
];

export function JobCardsClient() {
  const { can } = useRole();
  const [jobCards, setJobCards] = useState<MockJobCard[]>([]);
  const [mechanics, setMechanics] = useState<InternalMechanic[]>([]);
  const [partsCatalog, setPartsCatalog] = useState<InventoryItemDto[]>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<MockJobCard | null>(null);
  const [partIdToIssue, setPartIdToIssue] = useState('');
  const [partQty, setPartQty] = useState(1);

  const [newCard, setNewCard] = useState({
    registrationNumber: '',
    carModel: '',
    customerName: '',
    customerPhone: '',
    odometerIn: '',
    bayNumber: 'Bay 1 (Mechanical Lift)',
    assignedMechanicName: '',
    complaintNotes: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = statusFilter !== 'ALL' ? `?status=${statusFilter}` : '';
      const res = await fetch(`/api/dashboard/job-cards${qs}`, { cache: 'no-store' });
      const json = await res.json();
      if (res.ok && json.success) {
        setJobCards(json.data.items);
        setMechanics(json.data.mechanics);
        setPartsCatalog(json.data.partsCatalog);
        if (!partIdToIssue && json.data.partsCatalog.length > 0) {
          setPartIdToIssue(json.data.partsCatalog[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, partIdToIssue]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateJobCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    const res = await fetch('/api/dashboard/job-cards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newCard,
        odometerIn: Number(newCard.odometerIn) || 0,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setFeedback(json.error?.message || 'Unable to create job card');
    } else {
      setFeedback(`Opened digital job card ${json.data.cardNumber}.`);
      setCreateOpen(false);
      setNewCard({
        registrationNumber: '',
        carModel: '',
        customerName: '',
        customerPhone: '',
        odometerIn: '',
        bayNumber: 'Bay 1 (Mechanical Lift)',
        assignedMechanicName: '',
        complaintNotes: '',
      });
      loadData();
    }
  };

  const patchJobCard = async (payload: Record<string, unknown>, message: string) => {
    setFeedback('');
    const res = await fetch('/api/dashboard/job-cards', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setFeedback(json.error?.message || 'Failed to update job card');
    } else {
      setFeedback(message);
      setSelectedCard(json.data);
      loadData();
    }
  };

  return (
    <div className="space-y-5">
      <DashboardPageHeader
        title="Digital Job Cards & Workshop Floor"
        description="Manage vehicle inspection, internal mechanic assignment, repair estimates, parts consumption, QC checks, and final vehicle delivery."
        actions={
          <Button variant="accent" size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            New Job Card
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
            <option value="ALL">All Job Card Stages</option>
            {JOB_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st.replace(/_/g, ' ')}
              </option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-8 flex items-center justify-end text-xs text-[#64748B]">
          Mechanics work internally under Manager &amp; Admin assignment (no mechanic portal login).
        </div>
      </FilterBar>

      <Card>
        {loading ? (
          <div className="p-8 text-center text-xs text-[#64748B]">Loading job cards...</div>
        ) : jobCards.length === 0 ? (
          <EmptyState
            icon={Wrench}
            title="No job cards in this stage"
            description="Create a new digital job card or clear the stage filter."
            actionLabel="New Job Card"
            onAction={() => setCreateOpen(true)}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job Card</TableHead>
                <TableHead>Vehicle &amp; Customer</TableHead>
                <TableHead>Internal Technician</TableHead>
                <TableHead>Estimate</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead className="text-right">Floor Control</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobCards.map((jc) => (
                <TableRow key={jc.id}>
                  <TableCell>
                    <div className="font-mono font-bold text-[#0F172A]">{jc.cardNumber}</div>
                    <div className="text-[11px] text-[#64748B]">{jc.bayNumber}</div>
                  </TableCell>
                  <TableCell>
                    <div className="font-semibold text-[#0F172A]">
                      {jc.registrationNumber} — {jc.carModel}
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      {jc.customerName} ({jc.odometerIn.toLocaleString('en-IN')} km in)
                    </div>
                  </TableCell>
                  <TableCell>
                    {jc.assignedMechanicName ? (
                      <Badge variant="default">{jc.assignedMechanicName}</Badge>
                    ) : (
                      <span className="text-xs text-amber-700 font-medium">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        jc.estimateStatus === 'approved'
                          ? 'success'
                          : jc.estimateStatus === 'sent'
                            ? 'warning'
                            : jc.estimateStatus === 'rejected'
                              ? 'error'
                              : 'outline'
                      }
                    >
                      {(jc.estimateStatus || 'none').toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        jc.status === 'COMPLETED' || jc.status === 'READY_FOR_DELIVERY'
                          ? 'success'
                          : jc.status === 'QUALITY_CHECK'
                            ? 'orange'
                            : 'info'
                      }
                    >
                      {jc.status.replace(/_/g, ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedCard(jc)}
                    >
                      Inspect / Update
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Create Job Card Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Digital Job Card"
        description="Starts vehicle inspection and allocates workshop bay & internal mechanic."
      >
        <form onSubmit={handleCreateJobCard} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="jc-reg">Vehicle Registration *</Label>
              <Input
                id="jc-reg"
                required
                value={newCard.registrationNumber}
                onChange={(e) => setNewCard({ ...newCard, registrationNumber: e.target.value })}
                placeholder="UP 70 EF 4412"
              />
            </div>
            <div>
              <Label htmlFor="jc-model">Car Model *</Label>
              <Input
                id="jc-model"
                required
                value={newCard.carModel}
                onChange={(e) => setNewCard({ ...newCard, carModel: e.target.value })}
                placeholder="Honda City ZX (2022)"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="jc-cust">Customer Name *</Label>
              <Input
                id="jc-cust"
                required
                value={newCard.customerName}
                onChange={(e) => setNewCard({ ...newCard, customerName: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="jc-odo">Odometer In (km)</Label>
              <Input
                id="jc-odo"
                type="number"
                value={newCard.odometerIn}
                onChange={(e) => setNewCard({ ...newCard, odometerIn: e.target.value })}
                placeholder="42100"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="jc-bay">Bay Assignment</Label>
              <Select
                id="jc-bay"
                value={newCard.bayNumber}
                onChange={(e) => setNewCard({ ...newCard, bayNumber: e.target.value })}
              >
                <option value="Bay 1 (Mechanical Lift)">Bay 1 (Mechanical Lift)</option>
                <option value="Bay 2 (Electrical / Diag)">Bay 2 (Electrical / Diag)</option>
                <option value="Bay 3 (Quick Service)">Bay 3 (Quick Service)</option>
                <option value="Bay 4 (Final Detailing)">Bay 4 (Final Detailing)</option>
              </Select>
            </div>
            {can(PERMISSIONS.MECHANICS_ASSIGN) && (
              <div>
                <Label htmlFor="jc-mech">Assign Internal Technician</Label>
                <Select
                  id="jc-mech"
                  value={newCard.assignedMechanicName}
                  onChange={(e) => setNewCard({ ...newCard, assignedMechanicName: e.target.value })}
                >
                  <option value="">Assign later</option>
                  {mechanics.map((m) => (
                    <option key={m.id} value={`${m.fullName} (${m.specialization.split(' ')[0]})`}>
                      {m.fullName} — {m.specialization}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </div>
          <div>
            <Label htmlFor="jc-comp">Customer Complaint</Label>
            <Textarea
              id="jc-comp"
              value={newCard.complaintNotes}
              onChange={(e) => setNewCard({ ...newCard, complaintNotes: e.target.value })}
              placeholder="AC cooling weak during afternoon traffic..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Open Job Card
            </Button>
          </div>
        </form>
      </Modal>

      {/* Job Card Floor Workflow & Inspection Modal */}
      {selectedCard && (
        <Modal
          isOpen={Boolean(selectedCard)}
          onClose={() => setSelectedCard(null)}
          maxWidth="2xl"
          title={`${selectedCard.cardNumber} — ${selectedCard.registrationNumber}`}
          description={`${selectedCard.carModel} • Customer: ${selectedCard.customerName}`}
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Label htmlFor="upd-stage">Workflow Stage</Label>
                <Select
                  id="upd-stage"
                  value={selectedCard.status}
                  onChange={(e) =>
                    patchJobCard(
                      { id: selectedCard.id, status: e.target.value },
                      `Moved ${selectedCard.cardNumber} to ${e.target.value}.`,
                    )
                  }
                >
                  {JOB_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/_/g, ' ')}
                    </option>
                  ))}
                </Select>
              </div>

              {can(PERMISSIONS.MECHANICS_ASSIGN) && (
                <div>
                  <Label htmlFor="upd-mech">Internal Mechanic</Label>
                  <Select
                    id="upd-mech"
                    value={selectedCard.assignedMechanicName || ''}
                    onChange={(e) =>
                      patchJobCard(
                        { id: selectedCard.id, assignedMechanicName: e.target.value },
                        `Assigned ${e.target.value || 'none'} to ${selectedCard.cardNumber}.`,
                      )
                    }
                  >
                    <option value="">Unassigned</option>
                    {mechanics.map((m) => (
                      <option
                        key={m.id}
                        value={`${m.fullName} (${m.specialization.split(' ')[0]})`}
                      >
                        {m.fullName}
                      </option>
                    ))}
                  </Select>
                </div>
              )}

              {can(PERMISSIONS.ESTIMATES_MANAGE) && (
                <div>
                  <Label htmlFor="upd-est">Customer Estimate Approval</Label>
                  <Select
                    id="upd-est"
                    value={selectedCard.estimateStatus || 'none'}
                    onChange={(e) =>
                      patchJobCard(
                        { id: selectedCard.id, estimateStatus: e.target.value },
                        `Updated customer estimate status to ${e.target.value}.`,
                      )
                    }
                  >
                    <option value="none">Not Prepared</option>
                    <option value="sent">Sent to Customer</option>
                    <option value="approved">Customer Approved</option>
                    <option value="rejected">Customer Declined</option>
                  </Select>
                </div>
              )}
            </div>

            <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
              <p className="font-semibold text-[#0F172A]">Inspection &amp; Diagnosis</p>
              <p className="text-[#475569] mt-1">{selectedCard.diagnosisNotes}</p>
            </div>

            {can(PERMISSIONS.INVENTORY_CONSUME) && (
              <div className="rounded-md border border-[#E2E8F0] p-3 space-y-2.5">
                <p className="font-semibold text-[#0F172A]">Issue Spare Part to Job Card</p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Select
                    value={partIdToIssue}
                    onChange={(e) => setPartIdToIssue(e.target.value)}
                    className="flex-1"
                  >
                    {partsCatalog.map((item) => (
                      <option key={item.id} value={item.id} disabled={item.quantityInStock <= 0}>
                        {item.partNumber} — {item.name} ({item.quantityInStock} avail •{' '}
                        {formatPaise(item.unitPricePaise)})
                      </option>
                    ))}
                  </Select>
                  <Input
                    type="number"
                    min={1}
                    value={partQty}
                    onChange={(e) => setPartQty(Number(e.target.value) || 1)}
                    className="sm:w-20"
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() =>
                      patchJobCard(
                        {
                          id: selectedCard.id,
                          consumePart: { inventoryId: partIdToIssue, quantity: partQty },
                        },
                        `Issued spare part onto ${selectedCard.cardNumber}.`,
                      )
                    }
                  >
                    Issue Part
                  </Button>
                </div>
              </div>
            )}

            <div>
              <p className="font-semibold text-[#0F172A] mb-1.5">Parts &amp; Labor Summary</p>
              <div className="rounded-md border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
                {selectedCard.partsUsed.map((p, idx) => (
                  <div key={idx} className="px-3 py-2 flex justify-between">
                    <span>
                      {p.quantity}x {p.name} ({p.partNumber})
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatPaise(p.unitPricePaise * p.quantity)}
                    </span>
                  </div>
                ))}
                {selectedCard.laborItems.map((l, idx) => (
                  <div key={idx} className="px-3 py-2 flex justify-between bg-[#F8FAFC]">
                    <span>
                      Labor: {l.description} ({l.hours}h)
                    </span>
                    <span className="font-semibold tabular-nums">{formatPaise(l.amountPaise)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
