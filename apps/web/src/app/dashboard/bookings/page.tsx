'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { INITIAL_BOOKINGS, MockBooking, PUBLIC_SERVICES } from '@/lib/mock-data';
import { TIME_SLOTS } from '@srm/config';
import { Search, Plus, Eye } from 'lucide-react';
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

export default function BookingsManagementPage() {
  return (
    <React.Suspense
      fallback={
        <div className="p-8 text-xs text-[#64748B]">Loading bookings workspace...</div>
      }
    >
      <BookingsManagementContent />
    </React.Suspense>
  );
}

function BookingsManagementContent() {
  const searchParams = useSearchParams();
  const deepLinkId = searchParams.get('id');

  const [bookings, setBookings] = React.useState<MockBooking[]>(INITIAL_BOOKINGS);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');
  const [selectedBooking, setSelectedBooking] = React.useState<MockBooking | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);

  React.useEffect(() => {
    try {
      const stored = localStorage.getItem('srm_bookings');
      if (stored) {
        const parsed: MockBooking[] = JSON.parse(stored);
        const merged = [
          ...parsed,
          ...INITIAL_BOOKINGS.filter((b) => !parsed.some((p) => p.id === b.id)),
        ];
        setBookings(merged);
        if (deepLinkId) {
          const found = merged.find((b) => b.id === deepLinkId);
          if (found) setSelectedBooking(found);
        }
      } else if (deepLinkId) {
        const found = INITIAL_BOOKINGS.find((b) => b.id === deepLinkId);
        if (found) setSelectedBooking(found);
      }
    } catch {
      // fallback
    }
  }, [deepLinkId]);

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      b.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.bookingCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.customerPhone.includes(searchQuery);

    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const updateBookingStatus = (id: string, newStatus: MockBooking['status']) => {
    const updated = bookings.map((b) => (b.id === id ? { ...b, status: newStatus } : b));
    setBookings(updated);
    if (selectedBooking && selectedBooking.id === id) {
      setSelectedBooking({ ...selectedBooking, status: newStatus });
    }
  };

  const [newBookingData, setNewBookingData] = React.useState({
    name: '',
    phone: '',
    regNo: '',
    carModel: '',
    service: PUBLIC_SERVICES[0]!.name,
    date: new Date().toISOString().split('T')[0],
    slot: (TIME_SLOTS[0] as string) || '10:00 - 11:00',
    notes: '',
  });

  const handleCreateManualBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const created: MockBooking = {
      id: `bk-${Date.now()}`,
      bookingCode: `SRM-BK-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: newBookingData.name,
      customerPhone: newBookingData.phone,
      registrationNumber: newBookingData.regNo.toUpperCase(),
      carModel: newBookingData.carModel,
      serviceCategory: newBookingData.service,
      preferredDate: newBookingData.date || '2026-12-10',
      preferredTimeSlot: newBookingData.slot,
      notes: newBookingData.notes || 'Walk-in booking created by supervisor',
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };

    setBookings([created, ...bookings]);
    setIsAddModalOpen(false);
    setNewBookingData({
      name: '',
      phone: '',
      regNo: '',
      carModel: '',
      service: PUBLIC_SERVICES[0]!.name,
      date: new Date().toISOString().split('T')[0],
      slot: (TIME_SLOTS[0] as string) || '10:00 - 11:00',
      notes: '',
    });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <DashboardPageHeader
        title="Bookings & Appointments"
        description="Review online requests, confirm arrival slots, and manage walk-in intake."
        actions={
          <Button variant="accent" size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            New Intake Booking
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
            aria-label="Search bookings"
            placeholder="Search by customer, phone, registration, or booking code..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            aria-label="Filter bookings by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses ({bookings.length})</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
        </div>
      </FilterBar>

      <Card>
        <CardContent className="p-0">
          {filteredBookings.length === 0 ? (
            <EmptyState
              title="No bookings found"
              description="No appointments matched your search or status filter."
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
                  <TableHead>Code</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Slot</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono font-bold text-[#0F172A] whitespace-nowrap">
                      {b.bookingCode}
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold block text-[#111827]">{b.customerName}</span>
                      <span className="text-[11px] text-[#64748B] font-mono">
                        {b.customerPhone}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono font-semibold block text-[#0F172A]">
                        {b.registrationNumber}
                      </span>
                      <span className="text-[11px] text-[#64748B]">{b.carModel}</span>
                    </TableCell>
                    <TableCell>{b.serviceCategory}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span className="block font-medium text-[#111827]">{b.preferredDate}</span>
                      <span className="text-[11px] text-[#64748B]">{b.preferredTimeSlot}</span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          b.status === 'CONFIRMED'
                            ? 'success'
                            : b.status === 'PENDING'
                              ? 'warning'
                              : b.status === 'IN_PROGRESS'
                                ? 'info'
                                : b.status === 'CANCELLED'
                                  ? 'error'
                                  : 'default'
                        }
                      >
                        {b.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelectedBooking(b)}>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        Manage
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {selectedBooking && (
        <Modal
          isOpen={Boolean(selectedBooking)}
          onClose={() => setSelectedBooking(null)}
          title={`Booking ${selectedBooking.bookingCode}`}
          description="Review appointment details and update workflow stage"
        >
          <div className="space-y-4 text-xs">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-md bg-[#F8FAFC] border border-[#E2E8F0]">
              <div>
                <dt className="text-[#64748B] text-[11px]">Customer</dt>
                <dd className="font-bold text-[#0F172A] text-sm mt-0.5">
                  {selectedBooking.customerName}
                </dd>
                <dd className="text-[#64748B] font-mono">{selectedBooking.customerPhone}</dd>
              </div>
              <div>
                <dt className="text-[#64748B] text-[11px]">Vehicle</dt>
                <dd className="font-mono font-bold text-[#0F172A] text-sm mt-0.5">
                  {selectedBooking.registrationNumber}
                </dd>
                <dd className="text-[#64748B]">{selectedBooking.carModel}</dd>
              </div>
              <div>
                <dt className="text-[#64748B] text-[11px]">Service</dt>
                <dd className="font-semibold text-[#111827] mt-0.5">
                  {selectedBooking.serviceCategory}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B] text-[11px]">Slot</dt>
                <dd className="font-semibold text-[#111827] mt-0.5">
                  {selectedBooking.preferredDate} ({selectedBooking.preferredTimeSlot})
                </dd>
              </div>
            </dl>

            <div>
              <span className="text-[#64748B] font-semibold block mb-1">Reported Notes</span>
              <p className="p-3 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#111827]">
                {selectedBooking.notes}
              </p>
            </div>

            <div className="border-t border-[#E2E8F0] pt-4 space-y-2">
              <span className="font-semibold text-[#0F172A] block">Update Booking Status</span>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={selectedBooking.status === 'CONFIRMED' ? 'primary' : 'outline'}
                  onClick={() => updateBookingStatus(selectedBooking.id, 'CONFIRMED')}
                >
                  Confirm
                </Button>
                <Button
                  size="sm"
                  variant={selectedBooking.status === 'IN_PROGRESS' ? 'primary' : 'outline'}
                  onClick={() => updateBookingStatus(selectedBooking.id, 'IN_PROGRESS')}
                >
                  Move to Bay
                </Button>
                <Button
                  size="sm"
                  variant={selectedBooking.status === 'COMPLETED' ? 'primary' : 'outline'}
                  onClick={() => updateBookingStatus(selectedBooking.id, 'COMPLETED')}
                >
                  Complete
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-700 hover:bg-red-50"
                  onClick={() => updateBookingStatus(selectedBooking.id, 'CANCELLED')}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="New Intake Booking"
        description="Register a walk-in or telephone service appointment"
      >
        <form onSubmit={handleCreateManualBooking} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="bk-name">Customer Name *</Label>
              <Input
                id="bk-name"
                required
                placeholder="e.g. S. Narayanan"
                value={newBookingData.name}
                onChange={(e) => setNewBookingData({ ...newBookingData, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="bk-phone">Mobile Number *</Label>
              <Input
                id="bk-phone"
                type="tel"
                required
                placeholder="10-digit mobile"
                value={newBookingData.phone}
                onChange={(e) => setNewBookingData({ ...newBookingData, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="bk-reg">Registration Number *</Label>
              <Input
                id="bk-reg"
                required
                placeholder="e.g. UP 70 CA 9012"
                value={newBookingData.regNo}
                onChange={(e) =>
                  setNewBookingData({ ...newBookingData, regNo: e.target.value.toUpperCase() })
                }
              />
            </div>
            <div>
              <Label htmlFor="bk-model">Make &amp; Model *</Label>
              <Input
                id="bk-model"
                required
                placeholder="e.g. Maruti Swift ZXi"
                value={newBookingData.carModel}
                onChange={(e) => setNewBookingData({ ...newBookingData, carModel: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="bk-service">Service Package</Label>
            <Select
              id="bk-service"
              value={newBookingData.service}
              onChange={(e) => setNewBookingData({ ...newBookingData, service: e.target.value })}
            >
              {PUBLIC_SERVICES.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="bk-date">Service Date</Label>
              <Input
                id="bk-date"
                type="date"
                required
                value={newBookingData.date}
                onChange={(e) => setNewBookingData({ ...newBookingData, date: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="bk-slot">Time Slot</Label>
              <Select
                id="bk-slot"
                value={newBookingData.slot}
                onChange={(e) => setNewBookingData({ ...newBookingData, slot: e.target.value })}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="bk-notes">Intake Notes</Label>
            <Textarea
              id="bk-notes"
              placeholder="Customer complaints or inspection notes..."
              rows={2}
              value={newBookingData.notes}
              onChange={(e) => setNewBookingData({ ...newBookingData, notes: e.target.value })}
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Save Booking
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
