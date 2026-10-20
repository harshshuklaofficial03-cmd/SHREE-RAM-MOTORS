'use client';

import * as React from 'react';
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

export default function BookingsManagementPage() {
  const [bookings, setBookings] = React.useState<MockBooking[]>(INITIAL_BOOKINGS);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('ALL');
  const [selectedBooking, setSelectedBooking] = React.useState<MockBooking | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);

  // Load from localStorage if any online booking was created
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem('srm_bookings');
      if (stored) {
        const parsed = JSON.parse(stored);
        setBookings([
          ...parsed,
          ...INITIAL_BOOKINGS.filter((b) => !parsed.some((p: MockBooking) => p.id === b.id)),
        ]);
      }
    } catch {
      // fallback
    }
  }, []);

  // Filtered list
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

  // Form state for creating a manual booking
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
      preferredDate: newBookingData.date || '2026-10-22',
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
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER & ACTIONS ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">
            Bookings & Appointments
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review online appointment requests, schedule intake slots, and issue job cards.
          </p>
        </div>

        <Button variant="accent" size="sm" onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          Create Intake Booking
        </Button>
      </div>

      {/* ── FILTERS & SEARCH BAR ───────────────────────────── */}
      <Card className="p-4 border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <Input
              placeholder="Search by customer name, phone, car registration, or booking code..."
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
              <option value="ALL">All Statuses ({bookings.length})</option>
              <option value="PENDING">Pending Confirmation</option>
              <option value="CONFIRMED">Confirmed Slots</option>
              <option value="IN_PROGRESS">In Progress in Bay</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* ── BOOKINGS LIST TABLE ───────────────────────────── */}
      <Card className="border-slate-200">
        <CardContent className="p-0">
          {filteredBookings.length === 0 ? (
            <EmptyState
              title="No bookings found"
              description="No service appointments matched your search or status filter."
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
                  <TableHead>Customer Details</TableHead>
                  <TableHead>Vehicle Info</TableHead>
                  <TableHead>Requested Service</TableHead>
                  <TableHead>Schedule Slot</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-mono font-bold text-xs text-[#1B2A4A]">
                      {b.bookingCode}
                    </TableCell>
                    <TableCell>
                      <span className="font-bold block text-xs text-slate-900">
                        {b.customerName}
                      </span>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {b.customerPhone}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold block text-xs text-slate-800">
                        {b.registrationNumber}
                      </span>
                      <span className="text-[11px] text-slate-500">{b.carModel}</span>
                    </TableCell>
                    <TableCell className="text-xs text-slate-700">{b.serviceCategory}</TableCell>
                    <TableCell>
                      <span className="text-xs font-medium block text-slate-800">
                        {b.preferredDate}
                      </span>
                      <span className="text-[11px] text-slate-400">{b.preferredTimeSlot}</span>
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
                                : 'default'
                        }
                      >
                        {b.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelectedBooking(b)}>
                        <Eye className="w-3.5 h-3.5 mr-1" />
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

      {/* ── DETAIL & STATUS MODAL ─────────────────────────── */}
      {selectedBooking && (
        <Modal
          isOpen={Boolean(selectedBooking)}
          onClose={() => setSelectedBooking(null)}
          title={`Booking Details: ${selectedBooking.bookingCode}`}
          description="Review appointment specifications and advance status"
        >
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Customer
                </span>
                <span className="font-bold text-slate-800 text-sm block">
                  {selectedBooking.customerName}
                </span>
                <span className="text-slate-600 font-mono">{selectedBooking.customerPhone}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Vehicle Details
                </span>
                <span className="font-bold text-slate-800 text-sm block">
                  {selectedBooking.registrationNumber}
                </span>
                <span className="text-slate-600">{selectedBooking.carModel}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Service Category
                </span>
                <span className="font-semibold text-slate-800">
                  {selectedBooking.serviceCategory}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Requested Date & Slot
                </span>
                <span className="font-semibold text-slate-800">
                  {selectedBooking.preferredDate} ({selectedBooking.preferredTimeSlot})
                </span>
              </div>
            </div>

            <div>
              <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">
                Customer Notes / Symptoms
              </span>
              <p className="p-3 rounded-lg bg-slate-100 text-slate-700 italic">
                &ldquo;{selectedBooking.notes}&rdquo;
              </p>
            </div>

            {/* Quick Status Changers */}
            <div className="border-t border-slate-100 pt-4 space-y-2">
              <span className="text-slate-700 font-bold block">Update Status:</span>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={selectedBooking.status === 'CONFIRMED' ? 'primary' : 'outline'}
                  onClick={() => updateBookingStatus(selectedBooking.id, 'CONFIRMED')}
                >
                  Confirm Appointment
                </Button>
                <Button
                  size="sm"
                  variant={selectedBooking.status === 'IN_PROGRESS' ? 'primary' : 'outline'}
                  onClick={() => updateBookingStatus(selectedBooking.id, 'IN_PROGRESS')}
                >
                  Move to Bay (In Progress)
                </Button>
                <Button
                  size="sm"
                  variant={selectedBooking.status === 'COMPLETED' ? 'primary' : 'outline'}
                  onClick={() => updateBookingStatus(selectedBooking.id, 'COMPLETED')}
                >
                  Mark Completed
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-600 hover:bg-red-50"
                  onClick={() => updateBookingStatus(selectedBooking.id, 'CANCELLED')}
                >
                  Cancel Booking
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ── CREATE MANUAL BOOKING MODAL ───────────────────── */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create Intake Booking"
        description="Log a new walk-in or telephone service appointment"
      >
        <form onSubmit={handleCreateManualBooking} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Customer Name *</Label>
              <Input
                required
                placeholder="e.g. S. Narayanan"
                value={newBookingData.name}
                onChange={(e) => setNewBookingData({ ...newBookingData, name: e.target.value })}
              />
            </div>
            <div>
              <Label>Mobile Number *</Label>
              <Input
                required
                placeholder="e.g. 98110 00000"
                value={newBookingData.phone}
                onChange={(e) => setNewBookingData({ ...newBookingData, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Registration Number *</Label>
              <Input
                required
                placeholder="e.g. DL 03 CA 9012"
                value={newBookingData.regNo}
                onChange={(e) =>
                  setNewBookingData({
                    ...newBookingData,
                    regNo: e.target.value.toUpperCase(),
                  })
                }
              />
            </div>
            <div>
              <Label>Make & Model *</Label>
              <Input
                required
                placeholder="e.g. Maruti Swift ZXi"
                value={newBookingData.carModel}
                onChange={(e) => setNewBookingData({ ...newBookingData, carModel: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label>Service Required</Label>
            <Select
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Service Date</Label>
              <Input
                type="date"
                required
                value={newBookingData.date}
                onChange={(e) => setNewBookingData({ ...newBookingData, date: e.target.value })}
              />
            </div>
            <div>
              <Label>Time Slot</Label>
              <Select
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
            <Label>Notes</Label>
            <Textarea
              placeholder="Intake diagnosis notes..."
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
