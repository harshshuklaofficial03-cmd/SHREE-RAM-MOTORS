'use client';

import * as React from 'react';
import { INITIAL_JOB_CARDS, MockJobCard } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { Search, Plus, Wrench, Package } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select, Textarea, Label } from '@/components/ui/input';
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

export default function JobCardsPage() {
  const [jobCards, setJobCards] = React.useState<MockJobCard[]>(INITIAL_JOB_CARDS);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('ALL');
  const [selectedCard, setSelectedCard] = React.useState<MockJobCard | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);

  const filtered = jobCards.filter((j) => {
    const matchesSearch =
      j.cardNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.carModel.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || j.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const advanceStatus = (id: string, nextStatus: MockJobCard['status']) => {
    const updated = jobCards.map((j) => (j.id === id ? { ...j, status: nextStatus } : j));
    setJobCards(updated);
    if (selectedCard && selectedCard.id === id) {
      setSelectedCard({ ...selectedCard, status: nextStatus });
    }
  };

  const calculateJobTotal = (card: MockJobCard) => {
    const partsTotal = card.partsUsed.reduce((acc, p) => acc + p.unitPricePaise * p.quantity, 0);
    const laborTotal = card.laborItems.reduce((acc, l) => acc + l.amountPaise, 0);
    const subtotal = partsTotal + laborTotal;
    const gst = Math.round(subtotal * 0.18);
    const grandTotal = subtotal + gst;
    return { partsTotal, laborTotal, subtotal, gst, grandTotal };
  };

  // State for creating new Job Card
  const [newCardData, setNewCardData] = React.useState({
    regNo: '',
    carModel: '',
    customerName: '',
    customerPhone: '',
    odometerIn: 32000,
    bay: 'Bay 1 (Mechanical Lift)',
    complaints: '',
    diagnosis: '',
  });

  const handleCreateJobCard = (e: React.FormEvent) => {
    e.preventDefault();
    const created: MockJobCard = {
      id: `jc-${Date.now()}`,
      cardNumber: `SRM-JC-2026-${Math.floor(100 + Math.random() * 900)}`,
      registrationNumber: newCardData.regNo.toUpperCase(),
      carModel: newCardData.carModel,
      customerName: newCardData.customerName,
      customerPhone: newCardData.customerPhone,
      odometerIn: Number(newCardData.odometerIn),
      odometerOut: null,
      bayNumber: newCardData.bay,
      status: 'INSPECTION',
      complaintNotes: newCardData.complaints,
      diagnosisNotes: newCardData.diagnosis || 'Intake inspection ongoing',
      partsUsed: [],
      laborItems: [
        {
          description: 'Comprehensive 40-Point Workshop Intake & Diagnostics',
          hours: 1.0,
          amountPaise: 80000,
        },
      ],
      supervisorName: 'Karan Verma (Supervisor)',
      estimatedCompletion: 'Tomorrow, 04:00 PM',
      createdAt: new Date().toISOString(),
    };
    setJobCards([created, ...jobCards]);
    setIsCreateModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER & ACTIONS ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">Workshop Job Cards</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track active service jobs, parts requisition, mechanic labor, and quality verification.
          </p>
        </div>

        <Button variant="accent" size="sm" onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          Create Job Card
        </Button>
      </div>

      {/* ── FILTERS & SEARCH ───────────────────────────────── */}
      <Card className="p-4 border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <Input
              placeholder="Search by job card number, registration, car model, or customer..."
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
              <option value="ALL">All Statuses ({jobCards.length})</option>
              <option value="INSPECTION">Inspection</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="WAITING_PARTS">Waiting for Parts</option>
              <option value="QUALITY_CHECK">Quality Check</option>
              <option value="READY_FOR_DELIVERY">Ready for Delivery</option>
              <option value="COMPLETED">Completed</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* ── JOB CARDS TABLE ───────────────────────────────── */}
      <Card className="border-slate-200">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              title="No job cards found"
              description="No active or past job cards matched your filter."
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
                  <TableHead>Card Number</TableHead>
                  <TableHead>Vehicle & Owner</TableHead>
                  <TableHead>Bay Assigned</TableHead>
                  <TableHead>Odometer In</TableHead>
                  <TableHead>Current Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((j) => {
                  const totals = calculateJobTotal(j);
                  return (
                    <TableRow key={j.id}>
                      <TableCell className="font-mono font-bold text-xs text-[#1B2A4A]">
                        {j.cardNumber}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900">
                            {j.registrationNumber}
                          </span>
                          <span className="text-[11px] text-slate-400 font-normal">
                            ({j.carModel})
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 block">
                          {j.customerName} • {j.customerPhone}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-slate-700">{j.bayNumber}</TableCell>
                      <TableCell className="font-mono text-xs text-slate-700">
                        {j.odometerIn.toLocaleString('en-IN')} km
                      </TableCell>
                      <TableCell className="font-bold text-xs text-[#1B2A4A]">
                        {formatPaise(totals.grandTotal)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            j.status === 'READY_FOR_DELIVERY' || j.status === 'COMPLETED'
                              ? 'success'
                              : j.status === 'WAITING_PARTS'
                                ? 'error'
                                : j.status === 'IN_PROGRESS'
                                  ? 'info'
                                  : 'warning'
                          }
                        >
                          {j.status.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => setSelectedCard(j)}>
                          Inspect Card
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ── JOB CARD INSPECTION MODAL ─────────────────────── */}
      {selectedCard && (
        <Modal
          isOpen={Boolean(selectedCard)}
          onClose={() => setSelectedCard(null)}
          title={`Job Card: ${selectedCard.cardNumber}`}
          description={`${selectedCard.registrationNumber} • ${selectedCard.carModel}`}
          maxWidth="2xl"
        >
          {(() => {
            const totals = calculateJobTotal(selectedCard);
            return (
              <div className="space-y-5 text-xs">
                {/* Meta details */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">
                      Customer
                    </span>
                    <span className="font-bold text-slate-800">{selectedCard.customerName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">
                      Bay
                    </span>
                    <span className="font-medium text-slate-700">{selectedCard.bayNumber}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">
                      Odometer In
                    </span>
                    <span className="font-mono font-bold text-slate-800">
                      {selectedCard.odometerIn.toLocaleString('en-IN')} km
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">
                      Supervisor
                    </span>
                    <span className="font-medium text-slate-700">
                      {selectedCard.supervisorName}
                    </span>
                  </div>
                </div>

                {/* Complaint and Diagnosis */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-3 rounded-lg border border-slate-200 bg-white space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Reported Symptoms / Complaints
                    </span>
                    <p className="text-slate-700">{selectedCard.complaintNotes}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-white space-y-1">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Supervisor Diagnosis Notes
                    </span>
                    <p className="text-slate-700">{selectedCard.diagnosisNotes}</p>
                  </div>
                </div>

                {/* Parts Requisitioned */}
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-[#E8701A]" />
                    Parts Requisitioned ({selectedCard.partsUsed.length})
                  </h4>
                  {selectedCard.partsUsed.length === 0 ? (
                    <p className="text-slate-400 italic text-[11px] p-2 bg-slate-50 rounded">
                      No parts added yet.
                    </p>
                  ) : (
                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Part Name</TableHead>
                            <TableHead>Part No.</TableHead>
                            <TableHead>Qty</TableHead>
                            <TableHead className="text-right">Unit Price</TableHead>
                            <TableHead className="text-right">Subtotal</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedCard.partsUsed.map((p, idx) => (
                            <TableRow key={idx}>
                              <TableCell className="font-semibold">{p.name}</TableCell>
                              <TableCell className="font-mono text-[11px]">
                                {p.partNumber}
                              </TableCell>
                              <TableCell>{p.quantity}</TableCell>
                              <TableCell className="text-right font-mono">
                                {formatPaise(p.unitPricePaise)}
                              </TableCell>
                              <TableCell className="text-right font-mono font-bold">
                                {formatPaise(p.unitPricePaise * p.quantity)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>

                {/* Labor Line Items */}
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-[#E8701A]" />
                    Labor & Workshop Operations ({selectedCard.laborItems.length})
                  </h4>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Labor Description</TableHead>
                          <TableHead>Hours</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCard.laborItems.map((l, idx) => (
                          <TableRow key={idx}>
                            <TableCell className="font-medium">{l.description}</TableCell>
                            <TableCell>{l.hours} hr</TableCell>
                            <TableCell className="text-right font-mono font-bold">
                              {formatPaise(l.amountPaise)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                {/* Totals & GST Summary */}
                <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
                  <div className="flex justify-between text-slate-400">
                    <span>Parts Total:</span>
                    <span className="font-mono text-slate-200">
                      {formatPaise(totals.partsTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Labor Charges:</span>
                    <span className="font-mono text-slate-200">
                      {formatPaise(totals.laborTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>GST (18% — CGST 9% + SGST 9%):</span>
                    <span className="font-mono text-slate-200">{formatPaise(totals.gst)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold border-t border-slate-800 pt-2 text-white">
                    <span>Total Estimate:</span>
                    <span className="font-mono text-emerald-400 text-base">
                      {formatPaise(totals.grandTotal)}
                    </span>
                  </div>
                </div>

                {/* Status Advancement Stepper */}
                <div className="border-t border-slate-100 pt-3 space-y-2">
                  <span className="text-slate-800 font-bold block">Advance Job Card Stage:</span>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant={selectedCard.status === 'IN_PROGRESS' ? 'primary' : 'outline'}
                      onClick={() => advanceStatus(selectedCard.id, 'IN_PROGRESS')}
                    >
                      In Progress (Bay Active)
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedCard.status === 'WAITING_PARTS' ? 'primary' : 'outline'}
                      onClick={() => advanceStatus(selectedCard.id, 'WAITING_PARTS')}
                    >
                      Waiting for Parts
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedCard.status === 'QUALITY_CHECK' ? 'primary' : 'outline'}
                      onClick={() => advanceStatus(selectedCard.id, 'QUALITY_CHECK')}
                    >
                      Quality Inspection
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedCard.status === 'READY_FOR_DELIVERY' ? 'primary' : 'outline'}
                      onClick={() => advanceStatus(selectedCard.id, 'READY_FOR_DELIVERY')}
                    >
                      Ready for Delivery
                    </Button>
                    <Button
                      size="sm"
                      variant={selectedCard.status === 'COMPLETED' ? 'accent' : 'outline'}
                      onClick={() => advanceStatus(selectedCard.id, 'COMPLETED')}
                    >
                      Handover Complete
                    </Button>
                  </div>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      {/* ── CREATE JOB CARD MODAL ─────────────────────────── */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Open New Job Card"
        description="Initiate repair intake and assign workshop service bay"
      >
        <form onSubmit={handleCreateJobCard} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Vehicle Registration Plate *</Label>
              <Input
                required
                placeholder="e.g. DL 08 CA 3942"
                value={newCardData.regNo}
                onChange={(e) =>
                  setNewCardData({
                    ...newCardData,
                    regNo: e.target.value.toUpperCase(),
                  })
                }
              />
            </div>
            <div>
              <Label>Make & Model *</Label>
              <Input
                required
                placeholder="e.g. Hyundai Creta 1.5"
                value={newCardData.carModel}
                onChange={(e) => setNewCardData({ ...newCardData, carModel: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Customer Name *</Label>
              <Input
                required
                placeholder="Owner name"
                value={newCardData.customerName}
                onChange={(e) => setNewCardData({ ...newCardData, customerName: e.target.value })}
              />
            </div>
            <div>
              <Label>Customer Phone *</Label>
              <Input
                required
                placeholder="Phone number"
                value={newCardData.customerPhone}
                onChange={(e) => setNewCardData({ ...newCardData, customerPhone: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Odometer at Intake (km) *</Label>
              <Input
                type="number"
                required
                value={newCardData.odometerIn}
                onChange={(e) =>
                  setNewCardData({ ...newCardData, odometerIn: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <Label>Service Bay</Label>
              <Select
                value={newCardData.bay}
                onChange={(e) => setNewCardData({ ...newCardData, bay: e.target.value })}
              >
                <option value="Bay 1 (Mechanical Lift)">Bay 1 (Mechanical Lift)</option>
                <option value="Bay 2 (Electrical / Diag)">Bay 2 (Electrical / Diag)</option>
                <option value="Bay 3 (Express Quick Service)">Bay 3 (Express Quick Service)</option>
                <option value="Bay 4 (Quality & Detailing)">Bay 4 (Quality & Detailing)</option>
              </Select>
            </div>
          </div>

          <div>
            <Label>Customer Complaints & Stated Problems *</Label>
            <Textarea
              required
              placeholder="e.g. Squeaking brakes, engine lag..."
              rows={2}
              value={newCardData.complaints}
              onChange={(e) => setNewCardData({ ...newCardData, complaints: e.target.value })}
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Generate Job Card
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
