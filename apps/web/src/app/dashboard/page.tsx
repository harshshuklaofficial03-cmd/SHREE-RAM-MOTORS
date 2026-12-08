'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRole } from '@/components/dashboard/role-context';
import {
  INITIAL_BOOKINGS,
  INITIAL_JOB_CARDS,
  INITIAL_INVENTORY,
  INITIAL_INVOICES,
  INITIAL_EXPENSES,
} from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import {
  CalendarCheck,
  ClipboardList,
  IndianRupee,
  AlertTriangle,
  ArrowUpRight,
  Plus,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { DashboardPageHeader, KpiCard } from '@/components/dashboard/dashboard-ui';

const BAY_STATUS = [
  {
    bay: 'Bay 1 · Mechanical',
    reg: 'DL 08 CA 3942',
    vehicle: 'Hyundai Creta 1.5',
    task: 'Front Brake Overhaul',
    status: 'Waiting Parts',
    variant: 'warning' as const,
  },
  {
    bay: 'Bay 2 · Electrical / Diag',
    reg: 'UP 16 BD 5520',
    vehicle: 'Tata Nexon Fearless+',
    task: 'ECU Scan & MAF Sensor',
    status: 'In Progress',
    variant: 'info' as const,
  },
  {
    bay: 'Bay 3 · Express Service',
    reg: 'Available',
    vehicle: 'Scheduled 02:00 PM slot',
    task: 'Ready for intake',
    status: 'Open',
    variant: 'outline' as const,
  },
  {
    bay: 'Bay 4 · Final Quality',
    reg: 'CH 01 BG 4410',
    vehicle: 'Toyota Innova Crysta',
    task: 'Clutch Replacement Tested',
    status: 'Ready',
    variant: 'success' as const,
  },
] as const;

export default function DashboardOverviewPage() {
  const { role, roleTitle } = useRole();

  const totalRevenuePaise = INITIAL_INVOICES.filter((i) => i.status === 'PAID').reduce(
    (acc, curr) => acc + curr.totalAmountPaise,
    0,
  );
  const totalExpensesPaise = INITIAL_EXPENSES.reduce((acc, curr) => acc + curr.amountPaise, 0);
  const netOperatingIncome = totalRevenuePaise - totalExpensesPaise;

  const activeJobCards = INITIAL_JOB_CARDS.filter(
    (j) => j.status !== 'COMPLETED' && j.status !== 'DRAFT',
  );
  const pendingBookings = INITIAL_BOOKINGS.filter((b) => b.status === 'PENDING');
  const lowStockItems = INITIAL_INVENTORY.filter(
    (i) => i.stockLevel === 'LOW_STOCK' || i.stockLevel === 'OUT_OF_STOCK',
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <DashboardPageHeader
        title="Workshop Overview"
        description="Operational summary of active bays, appointments, job cards, and inventory."
        badge={
          <Badge variant={role === 'OWNER' ? 'orange' : 'info'}>{roleTitle}</Badge>
        }
        actions={
          <>
            <Button href="/dashboard/job-cards" variant="accent" size="sm">
              <Plus className="w-4 h-4" aria-hidden="true" />
              New Job Card
            </Button>
            <Button href="/dashboard/bookings" variant="outline" size="sm">
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
              Manage Bookings
            </Button>
          </>
        }
      />

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard
          label={role === 'OWNER' ? 'Paid Revenue' : 'Billed Completed'}
          value={formatPaise(totalRevenuePaise)}
          hint={`${INITIAL_INVOICES.filter((i) => i.status === 'PAID').length} settled GST invoices`}
          icon={IndianRupee}
          tone="success"
        />
        <KpiCard
          label="Active in Bay"
          value={`${activeJobCards.length} Vehicle${activeJobCards.length === 1 ? '' : 's'}`}
          hint={`${INITIAL_JOB_CARDS.length} open job cards`}
          icon={ClipboardList}
        />
        <KpiCard
          label="Pending Bookings"
          value={`${pendingBookings.length} Request${pendingBookings.length === 1 ? '' : 's'}`}
          hint="Awaiting confirmation"
          icon={CalendarCheck}
          tone="accent"
        />
        <KpiCard
          label="Low Stock Parts"
          value={`${lowStockItems.length} SKU${lowStockItems.length === 1 ? '' : 's'}`}
          hint="At/below reorder level"
          icon={AlertTriangle}
          tone="warning"
        />
      </div>

      {/* Owner Financial Strip */}
      {role === 'OWNER' && (
        <div className="rounded-lg border border-[#1E293B] bg-[#0F172A] text-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1E293B]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FB923C]">
                Owner Financial Summary
              </p>
              <h2 className="font-heading text-base font-bold text-white">
                Cashflow &amp; Operating Balance
              </h2>
            </div>
            <Link
              href="/dashboard/reports"
              className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-[#1E293B] hover:bg-[#334155] border border-[#334155] px-3 py-1.5 rounded-md transition-colors"
            >
              P&amp;L Reports
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-md bg-[#1E293B]/60 border border-[#334155]/60">
              <span className="text-[#94A3B8] block">Paid GST Invoices</span>
              <span className="text-lg font-bold text-emerald-400 tabular-nums mt-1 block">
                {formatPaise(totalRevenuePaise)}
              </span>
            </div>
            <div className="p-3.5 rounded-md bg-[#1E293B]/60 border border-[#334155]/60">
              <span className="text-[#94A3B8] block">Recorded Expenses</span>
              <span className="text-lg font-bold text-red-300 tabular-nums mt-1 block">
                {formatPaise(totalExpensesPaise)}
              </span>
            </div>
            <div className="p-3.5 rounded-md bg-[#1E293B]/60 border border-[#334155]/60">
              <span className="text-[#94A3B8] block">Net Operating Balance</span>
              <span className="text-lg font-bold text-white tabular-nums mt-1 block">
                {formatPaise(netOperatingIncome)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Bay Allocation Grid */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b border-[#E2E8F0] py-4">
          <div>
            <CardTitle>Service Bay Allocation</CardTitle>
            <p className="text-xs text-[#64748B] mt-0.5">
              Current vehicle placement across workshop bays
            </p>
          </div>
          <Link
            href="/dashboard/job-cards"
            className="text-xs font-semibold text-[#EA580C] hover:text-[#C2410C]"
          >
            All Job Cards &rarr;
          </Link>
        </CardHeader>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {BAY_STATUS.map((item) => (
            <div
              key={item.bay}
              className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#64748B] truncate">
                  {item.bay}
                </span>
                <Badge variant={item.variant}>{item.status}</Badge>
              </div>
              <div className="text-xs">
                <p className="font-mono font-bold text-[#0F172A]">{item.reg}</p>
                <p className="text-[#111827] font-medium truncate">{item.vehicle}</p>
                <p className="text-[11px] text-[#64748B] truncate">{item.task}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recent Bookings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b border-[#E2E8F0] py-4">
          <div>
            <CardTitle>Recent Appointments</CardTitle>
            <p className="text-xs text-[#64748B] mt-0.5">
              Latest bookings queued for workshop intake
            </p>
          </div>
          <Button href="/dashboard/bookings" variant="outline" size="sm">
            View All
          </Button>
        </CardHeader>
        <CardContent className="p-0">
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
              {INITIAL_BOOKINGS.slice(0, 4).map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-mono font-bold text-[#0F172A] whitespace-nowrap">
                    {booking.bookingCode}
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold block text-[#111827]">
                      {booking.customerName}
                    </span>
                    <span className="text-[11px] text-[#64748B] font-mono">
                      {booking.customerPhone}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono font-semibold block text-[#0F172A]">
                      {booking.registrationNumber}
                    </span>
                    <span className="text-[11px] text-[#64748B]">{booking.carModel}</span>
                  </TableCell>
                  <TableCell className="text-[#111827]">{booking.serviceCategory}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className="block text-[#111827]">{booking.preferredDate}</span>
                    <span className="text-[11px] text-[#64748B]">{booking.preferredTimeSlot}</span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        booking.status === 'CONFIRMED'
                          ? 'success'
                          : booking.status === 'PENDING'
                            ? 'warning'
                            : booking.status === 'IN_PROGRESS'
                              ? 'info'
                              : 'default'
                      }
                    >
                      {booking.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      href={`/dashboard/bookings?id=${encodeURIComponent(booking.id)}`}
                      variant="outline"
                      size="sm"
                    >
                      Manage
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
