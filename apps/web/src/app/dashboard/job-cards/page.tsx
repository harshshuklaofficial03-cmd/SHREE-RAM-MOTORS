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
import { DashboardPageHeader, FilterBar } from '@/components/dashboard/dashboard-ui';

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
          description: '40-Point Workshop Intake & Diagnostics',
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
    <div className="space-y-5 animate-fade-in">
      <DashboardPageHeader
        title="Job Cards"
        description="Digital repair orders, parts requisition, labor charges, and quality release."
        actions={
          <Button variant="accent" size="sm" onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Create Job Card
          </Button>
        }
      />

      <FilterBar>
        <div className="sm:col-span-8 relative">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            aria-label="Search job cards"
            placeholder="Search by job card number, registration, car model, or customer..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            aria-label="Filter job cards by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses ({jobCards.length})</option>
            <option value="INSPECTION">Inspection</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="WAITING_PARTS">Waiting Parts</option>
            <option value="QUALITY_CHECK">Quality Check</option>
            <option value="READY_FOR_DELIVERY">Ready for Delivery</option>
            <option value="COMPLETED">Completed</option>
          </Select>
        </div>
      </FilterBar>

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              title="No job cards found"
              description="No active or completed job cards matched your filter."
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
                  <TableHead>Card No.</TableHead>
                  <TableHead>Vehicle &amp; Owner</TableHead>
                  <TableHead>Bay</TableHead>
                  <TableHead>Odometer In</TableHead>
                  <TableHead>Estimate Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((j) => {
                  const totals = calculateJobTotal(j);
                  return (
                    <TableRow key={j.id}>
                      <TableCell className="font-mono font-bold text-[#0F172A] whitespace-nowrap">
                        {j.cardNumber}
                      </TableCell>
                      <TableCell>
                        <span className="font-mono font-semibold text-[#0F172A] block">
                          {j.registrationNumber}{' '}
                          <span className="font-sans font-normal text-[#64748B]">
                            ({j.carModel})
                          </span>
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          {j.customerName} · {j.customerPhone}
                        </span>
                      </TableCell>
                      <TableCell>{j.bayNumber}</TableCell>
                      <TableCell className="font-mono tabular-nums whitespace-nowrap">
                        {j.odometerIn.toLocaleString('en-IN')} km
                      </TableCell>
                      <TableCell className="font-mono font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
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
                          {j.status.replace(/_/g, ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => setSelectedCard(j)}>
                          Inspect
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

      {selectedCard && (
        <Modal
          isOpen={Boolean(selectedCard)}
          onClose={() => setSelectedCard(null)}
          title={`Job Card: ${selectedCard.cardNumber}`}
          description={`${selectedCard.registrationNumber} · ${selectedCard.carModel}`}
          maxWidth="2xl"
        >
          {(() => {
            const totals = calculateJobTotal(selectedCard);
            return (
              <div className="space-y-5 text-xs">
                <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div>
                    <dt className="text-[#64748B]">Customer</dt>
                    <dd className="font-bold text-[#0F172A] mt-0.5">{selectedCard.customerName}</dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Bay</dt>
                    <dd className="font-medium text-[#111827] mt-0.5">{selectedCard.bayNumber}</dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Odometer In</dt>
                    <dd className="font-mono font-bold text-[#0F172A] tabular-nums mt-0.5">
                      {selectedCard.odometerIn.toLocaleString('en-IN')} km
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#64748B]">Supervisor</dt>
                    <dd className="font-medium text-[#111827] mt-0.5">
                      {selectedCard.supervisorName}
                    </dd>
                  </div>
                </dl>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-md border border-[#E2E8F0]">
                    <span className="text-[11px] font-semibold text-[#64748B] block mb-1">
                      Reported Complaints
                    </span>
                    <p className="text-[#111827]">{selectedCard.complaintNotes}</p>
                  </div>
                  <div className="p-3 rounded-md border border-[#E2E8F0]">
                    <span className="text-[11px] font-semibold text-[#64748B] block mb-1">
                      Supervisor Diagnosis
                    </span>
                    <p className="text-[#111827]">{selectedCard.diagnosisNotes}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-[#0F172A] mb-2 flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    Parts Issued ({selectedCard.partsUsed.length})
                  </h3>
                  {selectedCard.partsUsed.length === 0 ? (
                    <p className="text-[#64748B] p-3 rounded-md bg-[#F8FAFC] border border-[#E2E8F0]">
                      No parts issued yet.
                    </p>
                  ) : (
                    <div className="border border-[#E2E8F0] rounded-md overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Part</TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead>Qty</TableHead>
                            <TableHead className="text-right">Unit</TableHead>
                            <TableHead className="text-right">Subtotal</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {selectedCard.partsUsed.map((p, idx) => (
                            <TableRow key={idx}>
                              <TableCell className="font-medium">{p.name}</TableCell>
                              <TableCell className="font-mono text-[#64748B]">
                                {p.partNumber}
                              </TableCell>
                              <TableCell className="tabular-nums">{p.quantity}</TableCell>
                              <TableCell className="text-right font-mono tabular-nums">
                                {formatPaise(p.unitPricePaise)}
                              </TableCell>
                              <TableCell className="text-right font-mono font-bold tabular-nums">
                                {formatPaise(p.unitPricePaise * p.quantity)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold text-[#0F172A] mb-2 flex items-center gap-1.5">
                    <Wrench className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    Labor Operations ({selectedCard.laborItems.length})
                  </h3>
                  <div className="border border-[#E2E8F0] rounded-md overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Operation</TableHead>
                          <TableHead>Hours</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedCard.laborItems.map((l, idx) => (
                          <TableRow key={idx}>
                            <TableCell className="font-medium">{l.description}</TableCell>
                            <TableCell className="tabular-nums">{l.hours} hr</TableCell>
                            <TableCell className="text-right font-mono font-bold tabular-nums">
                              {formatPaise(l.amountPaise)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                <div className="p-4 rounded-md bg-[#0F172A] text-white space-y-1.5">
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Parts</span>
                    <span className="font-mono tabular-nums">{formatPaise(totals.partsTotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>Labor</span>
                    <span className="font-mono tabular-nums">{formatPaise(totals.laborTotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#94A3B8]">
                    <span>GST (18%)</span>
                    <span className="font-mono tabular-nums">{formatPaise(totals.gst)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold border-t border-[#1E293B] pt-2">
                    <span>Estimated Total</span>
                    <span className="font-mono text-emerald-400 tabular-nums">
                      {formatPaise(totals.grandTotal)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-[#E2E8F0] pt-3 space-y-2">
                  <span className="font-semibold text-[#0F172A] block">Update Job Stage</span>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ['IN_PROGRESS', 'In Progress'],
                        ['WAITING_PARTS', 'Waiting Parts'],
                        ['QUALITY_CHECK', 'Quality Check'],
                        ['READY_FOR_DELIVERY', 'Ready for Delivery'],
                        ['COMPLETED', 'Completed'],
                      ] as const
                    ).map(([statusKey, label]) => (
                      <Button
                        key={statusKey}
                        size="sm"
                        variant={selectedCard.status === statusKey ? 'primary' : 'outline'}
                        onClick={() => advanceStatus(selectedCard.id, statusKey)}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Open New Job Card"
        description="Log vehicle intake and assign workshop bay"
      >
        <form onSubmit={handleCreateJobCard} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="jc-reg">Registration Plate *</Label>
              <Input
                id="jc-reg"
                required
                placeholder="e.g. UP 70 AB 3942"
                value={newCardData.regNo}
                onChange={(e) =>
                  setNewCardData({ ...newCardData, regNo: e.target.value.toUpperCase() })
                }
              />
            </div>
            <div>
              <Label htmlFor="jc-model">Make &amp; Model *</Label>
              <Input
                id="jc-model"
                required
                placeholder="e.g. Hyundai Creta 1.5"
                value={newCardData.carModel}
                onChange={(e) => setNewCardData({ ...newCardData, carModel: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="jc-cust">Customer Name *</Label>
              <Input
                id="jc-cust"
                required
                value={newCardData.customerName}
                onChange={(e) =>
                  setNewCardData({ ...newCardData, customerName: e.target.value })
                }
              />
            </div>
            <div>
              <Label htmlFor="jc-phone">Customer Phone *</Label>
              <Input
                id="jc-phone"
                type="tel"
                required
                value={newCardData.customerPhone}
                onChange={(e) =>
                  setNewCardData({ ...newCardData, customerPhone: e.target.value })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="jc-odo">Odometer In (km) *</Label>
              <Input
                id="jc-odo"
                type="number"
                required
                value={newCardData.odometerIn}
                onChange={(e) =>
                  setNewCardData({ ...newCardData, odometerIn: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <Label htmlFor="jc-bay">Service Bay</Label>
              <Select
                id="jc-bay"
                value={newCardData.bay}
                onChange={(e) => setNewCardData({ ...newCardData, bay: e.target.value })}
              >
                <option value="Bay 1 (Mechanical Lift)">Bay 1 (Mechanical Lift)</option>
                <option value="Bay 2 (Electrical / Diag)">Bay 2 (Electrical / Diag)</option>
                <option value="Bay 3 (Express Quick Service)">Bay 3 (Express Quick Service)</option>
                <option value="Bay 4 (Quality & Detailing)">Bay 4 (Quality &amp; Detailing)</option>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="jc-comp">Reported Complaints *</Label>
            <Textarea
              id="jc-comp"
              required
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
