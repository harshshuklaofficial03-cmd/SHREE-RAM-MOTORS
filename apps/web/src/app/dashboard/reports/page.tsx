'use client';

import * as React from 'react';
import { INITIAL_INVOICES, INITIAL_EXPENSES, INITIAL_INVENTORY } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { Download, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';

export default function ReportsPage() {
  const [timeRange, setTimeRange] = React.useState('THIS_MONTH');
  const [downloadSuccess, setDownloadSuccess] = React.useState(false);

  const totalRevenue = INITIAL_INVOICES.reduce((acc, curr) => acc + curr.totalAmountPaise, 0);
  const totalExpenses = INITIAL_EXPENSES.reduce((acc, curr) => acc + curr.amountPaise, 0);
  const netProfit = totalRevenue - totalExpenses;

  // Inventory valuation
  const inventoryStockValue = INITIAL_INVENTORY.reduce(
    (acc, curr) => acc + curr.costPricePaise * curr.quantityInStock,
    0,
  );

  const handleExport = (_format: 'CSV' | 'PDF') => {
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER & ACTIONS ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">
            Workshop Analytics & Reports
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Analyze revenue margins, turnaround metrics, service popularity, and parts consumption.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="w-40 text-xs"
          >
            <option value="THIS_WEEK">Current Week</option>
            <option value="THIS_MONTH">October 2026</option>
            <option value="LAST_MONTH">September 2026</option>
            <option value="YEAR_TO_DATE">Fiscal Year 2026-27</option>
          </Select>

          <Button variant="outline" size="sm" onClick={() => handleExport('CSV')}>
            <FileSpreadsheet className="w-4 h-4 mr-1.5" />
            Export CSV
          </Button>

          <Button variant="accent" size="sm" onClick={() => handleExport('PDF')}>
            <Download className="w-4 h-4 mr-1.5" />
            Download Summary
          </Button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Report generated successfully! Download has been initiated.</span>
        </div>
      )}

      {/* ── HIGH LEVEL KPI SUMMARY ───────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-5 border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Total Invoiced Revenue
          </span>
          <h3 className="text-2xl font-black text-[#1B2A4A] mt-1">{formatPaise(totalRevenue)}</h3>
          <span className="text-[11px] text-emerald-600 font-semibold">
            +18.4% vs previous month
          </span>
        </Card>

        <Card className="p-5 border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Net Workshop Margin
          </span>
          <h3 className="text-2xl font-black text-emerald-700 mt-1">{formatPaise(netProfit)}</h3>
          <span className="text-[11px] text-slate-400">After operational expenses</span>
        </Card>

        <Card className="p-5 border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Avg Bay Turnaround Time
          </span>
          <h3 className="text-2xl font-black text-[#1B2A4A] mt-1">4.2 Hours</h3>
          <span className="text-[11px] text-slate-400">Intake to quality release</span>
        </Card>

        <Card className="p-5 border-slate-200">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Stock Inventory Asset Value
          </span>
          <h3 className="text-2xl font-black text-[#1B2A4A] mt-1">
            {formatPaise(inventoryStockValue)}
          </h3>
          <span className="text-[11px] text-slate-400">At current cost price</span>
        </Card>
      </div>

      {/* ── POPULAR SERVICE CATEGORIES DISTRIBUTION ──────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 border-slate-200 p-6 space-y-4">
          <div>
            <CardTitle className="text-base font-bold text-[#1B2A4A]">
              Service Revenue by Category
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Breakdown of labor and parts billed across major vehicle repair streams.
            </p>
          </div>

          <div className="space-y-3.5 pt-2 text-xs">
            {/* Category 1 */}
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span className="text-slate-800">General Periodic Servicing</span>
                <span className="font-mono text-slate-700">₹42,500 (45%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div className="bg-[#1B2A4A] h-2.5 rounded-full" style={{ width: '45%' }} />
              </div>
            </div>

            {/* Category 2 */}
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span className="text-slate-800">Brake Overhauls & Rotor Service</span>
                <span className="font-mono text-slate-700">₹24,800 (26%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div className="bg-[#E8701A] h-2.5 rounded-full" style={{ width: '26%' }} />
              </div>
            </div>

            {/* Category 3 */}
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span className="text-slate-800">Clutch & Mechanical Repairs</span>
                <span className="font-mono text-slate-700">₹18,200 (19%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '19%' }} />
              </div>
            </div>

            {/* Category 4 */}
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span className="text-slate-800">Computer Diagnostics & ECU Scans</span>
                <span className="font-mono text-slate-700">₹9,500 (10%)</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div className="bg-emerald-600 h-2.5 rounded-full" style={{ width: '10%' }} />
              </div>
            </div>
          </div>
        </Card>

        {/* Operational Efficiency Card */}
        <Card className="lg:col-span-5 border-slate-200 p-6 space-y-4">
          <div>
            <CardTitle className="text-base font-bold text-[#1B2A4A]">
              Operational Quality Indicators
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Service delivery standards and vehicle retention benchmarks.
            </p>
          </div>

          <div className="space-y-4 pt-1 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block">Same-Day Vehicle Delivery</span>
                <span className="text-[11px] text-slate-500">
                  For standard periodic maintenance
                </span>
              </div>
              <span className="text-base font-black text-emerald-700">92%</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block">
                  Estimate vs Final Invoice Accuracy
                </span>
                <span className="text-[11px] text-slate-500">
                  Variance within pre-approved quote
                </span>
              </div>
              <span className="text-base font-black text-[#1B2A4A]">98.4%</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-800 block">Customer Repeat Service Rate</span>
                <span className="text-[11px] text-slate-500">Owners visiting within 12 months</span>
              </div>
              <span className="text-base font-black text-[#E8701A]">78%</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
