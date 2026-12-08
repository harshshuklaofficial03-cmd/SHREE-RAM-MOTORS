'use client';

import * as React from 'react';
import { INITIAL_INVOICES, INITIAL_EXPENSES, INITIAL_INVENTORY } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { FileSpreadsheet, Printer, CheckCircle2, IndianRupee, TrendingUp, Package } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';
import { DashboardPageHeader, KpiCard } from '@/components/dashboard/dashboard-ui';

export default function ReportsPage() {
  const [timeRange, setTimeRange] = React.useState('THIS_MONTH');
  const [exportMessage, setExportMessage] = React.useState<string | null>(null);

  const totalRevenue = INITIAL_INVOICES.reduce((acc, curr) => acc + curr.totalAmountPaise, 0);
  const totalExpenses = INITIAL_EXPENSES.reduce((acc, curr) => acc + curr.amountPaise, 0);
  const netProfit = totalRevenue - totalExpenses;
  const inventoryStockValue = INITIAL_INVENTORY.reduce(
    (acc, curr) => acc + curr.costPricePaise * curr.quantityInStock,
    0,
  );

  const expenseCategories = React.useMemo(() => {
    const grouped = new Map<string, number>();
    for (const exp of INITIAL_EXPENSES) {
      grouped.set(exp.category, (grouped.get(exp.category) || 0) + exp.amountPaise);
    }
    return Array.from(grouped.entries()).map(([category, amountPaise]) => ({
      category,
      amountPaise,
      pct: totalExpenses > 0 ? Math.round((amountPaise / totalExpenses) * 100) : 0,
    }));
  }, [totalExpenses]);

  const handleExportCsv = () => {
    const rows = [
      ['Type', 'Reference', 'Label', 'Date', 'Amount_INR'],
      ...INITIAL_INVOICES.map((inv) => [
        'INVOICE',
        inv.invoiceNumber,
        `${inv.customerName} (${inv.registrationNumber})`,
        inv.issueDate,
        (inv.totalAmountPaise / 100).toFixed(2),
      ]),
      ...INITIAL_EXPENSES.map((exp) => [
        'EXPENSE',
        exp.invoiceOrReceiptRef,
        `${exp.title} (${exp.category})`,
        exp.date,
        (-exp.amountPaise / 100).toFixed(2),
      ]),
    ];

    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `srm-report-${timeRange.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    setExportMessage('CSV summary downloaded.');
    setTimeout(() => setExportMessage(null), 3000);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <DashboardPageHeader
        title="Workshop Reports"
        description="Financial ledger summary, expense breakdown, and inventory asset valuation."
        actions={
          <>
            <Select
              aria-label="Report period"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="w-40"
            >
              <option value="THIS_WEEK">Current Week</option>
              <option value="THIS_MONTH">Current Month</option>
              <option value="LAST_MONTH">Previous Month</option>
              <option value="YEAR_TO_DATE">Fiscal Year</option>
            </Select>
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
              Export CSV
            </Button>
            <Button variant="accent" size="sm" onClick={() => window.print()}>
              <Printer className="w-4 h-4" aria-hidden="true" />
              Print Summary
            </Button>
          </>
        }
      />

      {exportMessage && (
        <div
          role="status"
          className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{exportMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Invoiced Total"
          value={formatPaise(totalRevenue)}
          hint={`${INITIAL_INVOICES.length} invoices`}
          icon={IndianRupee}
        />
        <KpiCard
          label="Recorded Expenses"
          value={formatPaise(totalExpenses)}
          hint={`${INITIAL_EXPENSES.length} vouchers`}
          tone="danger"
        />
        <KpiCard
          label="Net Balance"
          value={formatPaise(netProfit)}
          hint="Invoiced minus recorded expenses"
          icon={TrendingUp}
          tone={netProfit >= 0 ? 'success' : 'danger'}
        />
        <KpiCard
          label="Stock Asset Value"
          value={formatPaise(inventoryStockValue)}
          hint="Valued at purchase cost"
          icon={Package}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader className="border-b border-[#E2E8F0] py-4">
            <CardTitle>Expense Breakdown by Category</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4 text-xs">
            {expenseCategories.map((item) => (
              <div key={item.category} className="space-y-1.5">
                <div className="flex justify-between font-semibold">
                  <span className="text-[#111827]">{item.category}</span>
                  <span className="font-mono text-[#0F172A] tabular-nums">
                    {formatPaise(item.amountPaise)} ({item.pct}%)
                  </span>
                </div>
                <div className="w-full bg-[#F1F5F9] rounded h-2 overflow-hidden">
                  <div
                    className="bg-[#0F172A] h-2 rounded"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="border-b border-[#E2E8F0] py-4">
            <CardTitle>Invoice Status Summary</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-3 text-xs">
            {(['PAID', 'SENT', 'DRAFT', 'OVERDUE'] as const).map((status) => {
              const matching = INITIAL_INVOICES.filter((i) => i.status === status);
              const sum = matching.reduce((acc, c) => acc + c.totalAmountPaise, 0);
              return (
                <div
                  key={status}
                  className="p-3 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-[#0F172A] block">{status}</span>
                    <span className="text-[11px] text-[#64748B]">
                      {matching.length} invoice{matching.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                    {formatPaise(sum)}
                  </span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
