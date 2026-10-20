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

export default function DashboardOverviewPage() {
  const { role, roleTitle } = useRole();

  // Calculate high-level stats from mock data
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
    <div className="space-y-8 animate-fade-in">
      {/* ── TOP WELCOME BAR & QUICK ACTIONS ──────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">Workshop Overview</h1>
            <Badge variant={role === 'OWNER' ? 'orange' : 'info'} className="text-[11px] font-bold">
              {roleTitle} View
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time status of bays, service bookings, job cards, and workshop throughput.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button href="/dashboard/job-cards" variant="accent" size="sm">
            <Plus className="w-4 h-4 mr-1.5" />
            New Job Card
          </Button>
          <Button href="/dashboard/bookings" variant="outline" size="sm">
            <CalendarCheck className="w-4 h-4 mr-1.5" />
            Manage Bookings
          </Button>
        </div>
      </div>

      {/* ── KPI METRICS CARDS ────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Metric 1: Revenue or Throughput */}
        <Card className="p-5 border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {role === 'OWNER' ? 'Monthly Paid Revenue' : 'Job Card Billing'}
            </span>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-[#1B2A4A]">{formatPaise(totalRevenuePaise)}</h3>
            <p className="text-[11px] text-slate-400">
              Across {INITIAL_INVOICES.filter((i) => i.status === 'PAID').length} paid GST invoices
            </p>
          </div>
        </Card>

        {/* Metric 2: Active Job Cards */}
        <Card className="p-5 border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active in Bay
            </span>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-[#1B2A4A]">{activeJobCards.length} Vehicles</h3>
            <p className="text-[11px] text-slate-400">
              {INITIAL_JOB_CARDS.length} total active job cards
            </p>
          </div>
        </Card>

        {/* Metric 3: Pending Bookings */}
        <Card className="p-5 border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pending Appointments
            </span>
            <div className="w-9 h-9 rounded-lg bg-orange-50 text-[#E8701A] flex items-center justify-center">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-[#1B2A4A]">
              {pendingBookings.length} Requests
            </h3>
            <p className="text-[11px] text-orange-600 font-medium">
              Requires supervisor confirmation
            </p>
          </div>
        </Card>

        {/* Metric 4: Low Stock Alerts */}
        <Card className="p-5 border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Stock Warnings
            </span>
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-[#1B2A4A]">{lowStockItems.length} Parts</h3>
            <p className="text-[11px] text-amber-600 font-medium">Below reorder threshold</p>
          </div>
        </Card>
      </div>

      {/* ── OWNER EXCLUSIVE FINANCIAL SUMMARY (IF ROLE === 'OWNER') ── */}
      {role === 'OWNER' && (
        <Card className="p-6 border-slate-200 bg-gradient-to-r from-slate-900 to-[#111A35] text-white">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
            <div>
              <span className="text-[10px] uppercase font-bold text-orange-400 tracking-wider">
                Owner Executive Financial Summary
              </span>
              <h3 className="text-base font-bold text-white">
                Workshop Cashflow & Operating Balance
              </h3>
            </div>
            <Button
              href="/dashboard/reports"
              variant="outline"
              size="sm"
              className="border-white/20 bg-white/10 text-white hover:bg-white/20 text-xs"
            >
              Detailed P&L Reports
              <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-slate-400">Total Billed Invoices</span>
              <p className="text-xl font-bold text-emerald-400">{formatPaise(totalRevenuePaise)}</p>
              <span className="text-[10px] text-slate-400">Inclusive of 18% GST</span>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-slate-400">Recorded Workshop Expenses</span>
              <p className="text-xl font-bold text-rose-300">{formatPaise(totalExpensesPaise)}</p>
              <span className="text-[10px] text-slate-400">Rent, power, parts, tools</span>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-slate-400">Net Operational Balance</span>
              <p className="text-xl font-bold text-white">{formatPaise(netOperatingIncome)}</p>
              <span className="text-[10px] text-slate-400">Operating margin estimate</span>
            </div>
          </div>
        </Card>
      )}

      {/* ── LIVE WORKSHOP BAY STATUS ──────────────────────── */}
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base font-bold text-[#1B2A4A]">
              Live Service Bay Status
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Current vehicle allocation across dedicated workshop bays.
            </p>
          </div>
          <Link href="/dashboard/job-cards">
            <span className="text-xs text-[#E8701A] font-semibold hover:underline">
              View All Job Cards →
            </span>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Bay 1 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Bay 1 (Mechanical)</span>
                <Badge variant="warning">Waiting Parts</Badge>
              </div>
              <div className="text-xs space-y-0.5">
                <span className="font-bold text-[#1B2A4A] block">DL 08 CA 3942</span>
                <span className="text-slate-500 block">Hyundai Creta 1.5</span>
                <span className="text-[11px] text-slate-400 block">Front Brake Overhaul</span>
              </div>
            </div>

            {/* Bay 2 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Bay 2 (Electrical/Diag)</span>
                <Badge variant="info">In Progress</Badge>
              </div>
              <div className="text-xs space-y-0.5">
                <span className="font-bold text-[#1B2A4A] block">UP 16 BD 5520</span>
                <span className="text-slate-500 block">Tata Nexon Fearless+</span>
                <span className="text-[11px] text-slate-400 block">ECU Scan & MAF Sensor</span>
              </div>
            </div>

            {/* Bay 3 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Bay 3 (Express Service)</span>
                <Badge variant="outline">Bay Available</Badge>
              </div>
              <div className="text-xs text-slate-400 py-1">
                Scheduled for 02:00 PM appointment intake
              </div>
            </div>

            {/* Bay 4 */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">Bay 4 (Final Quality)</span>
                <Badge variant="success">Ready for Delivery</Badge>
              </div>
              <div className="text-xs space-y-0.5">
                <span className="font-bold text-[#1B2A4A] block">CH 01 BG 4410</span>
                <span className="text-slate-500 block">Toyota Innova Crysta</span>
                <span className="text-[11px] text-slate-400 block">Clutch Replacement Tested</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── RECENT BOOKINGS & INTAKE ──────────────────────── */}
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base font-bold text-[#1B2A4A]">
              Recent Service Bookings
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest appointment requests placed through online portal.
            </p>
          </div>
          <Button href="/dashboard/bookings" variant="outline" size="sm">
            View All Bookings
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking Code</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Vehicle</TableHead>
                <TableHead>Requested Service</TableHead>
                <TableHead>Preferred Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INITIAL_BOOKINGS.slice(0, 4).map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-mono font-bold text-xs text-[#1B2A4A]">
                    {booking.bookingCode}
                  </TableCell>
                  <TableCell>
                    <span className="font-semibold block text-xs text-slate-900">
                      {booking.customerName}
                    </span>
                    <span className="text-[11px] text-slate-400">{booking.customerPhone}</span>
                  </TableCell>
                  <TableCell>
                    <span className="font-bold block text-xs text-slate-800">
                      {booking.registrationNumber}
                    </span>
                    <span className="text-[11px] text-slate-500">{booking.carModel}</span>
                  </TableCell>
                  <TableCell className="text-xs text-slate-700">
                    {booking.serviceCategory}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs block text-slate-800">{booking.preferredDate}</span>
                    <span className="text-[11px] text-slate-400">{booking.preferredTimeSlot}</span>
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
                    <Button href={`/dashboard/bookings?id=${booking.id}`} variant="outline" size="sm">
                      View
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
