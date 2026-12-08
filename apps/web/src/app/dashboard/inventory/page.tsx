'use client';

import * as React from 'react';
import { INITIAL_INVENTORY, MockInventoryItem } from '@/lib/mock-data';
import { formatPaise } from '@/lib/utils';
import { Search, Plus, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select, Label } from '@/components/ui/input';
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

export default function InventoryPage() {
  const [inventory, setInventory] = React.useState<MockInventoryItem[]>(INITIAL_INVENTORY);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);

  const lowStockCount = inventory.filter(
    (i) => i.stockLevel === 'LOW_STOCK' || i.stockLevel === 'OUT_OF_STOCK',
  ).length;

  const filtered = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.partNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const [newItem, setNewItem] = React.useState({
    partNumber: '',
    name: '',
    category: 'Filters' as MockInventoryItem['category'],
    stock: 10,
    reorder: 5,
    unitPrice: 500,
    costPrice: 350,
    supplier: '',
    shelf: 'Rack A-2',
  });

  const handleCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(newItem.stock);
    const reorder = Number(newItem.reorder);
    const stockLevel: MockInventoryItem['stockLevel'] =
      qty === 0 ? 'OUT_OF_STOCK' : qty <= reorder ? 'LOW_STOCK' : 'IN_STOCK';

    const created: MockInventoryItem = {
      id: `inv-${Date.now()}`,
      partNumber: newItem.partNumber.toUpperCase(),
      name: newItem.name,
      category: newItem.category,
      quantityInStock: qty,
      reorderLevel: reorder,
      unitPricePaise: Number(newItem.unitPrice) * 100,
      costPricePaise: Number(newItem.costPrice) * 100,
      supplier: newItem.supplier || 'OEM Spares India',
      shelfLocation: newItem.shelf,
      stockLevel,
    };

    setInventory([created, ...inventory]);
    setIsAddModalOpen(false);
    setNewItem({
      partNumber: '',
      name: '',
      category: 'Filters',
      stock: 10,
      reorder: 5,
      unitPrice: 500,
      costPrice: 350,
      supplier: '',
      shelf: 'Rack A-2',
    });
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <DashboardPageHeader
        title="Inventory & Spare Parts"
        description="Track OEM replacement components, fluids, shelf bins, and reorder alerts."
        actions={
          <Button variant="accent" size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Part SKU
          </Button>
        }
      />

      {lowStockCount > 0 && (
        <div
          role="status"
          className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-amber-900 text-xs"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <span>
              <strong>
                {lowStockCount} part{lowStockCount > 1 ? 's' : ''}
              </strong>{' '}
              at or below reorder threshold.
            </span>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="border-amber-300 bg-white text-amber-900"
            onClick={() => setCategoryFilter('ALL')}
          >
            View All SKUs
          </Button>
        </div>
      )}

      <FilterBar>
        <div className="sm:col-span-8 relative">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            aria-label="Search inventory"
            placeholder="Search by SKU, component name, or supplier..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All Categories ({inventory.length})</option>
            <option value="Oils & Fluids">Oils &amp; Fluids</option>
            <option value="Filters">Filters</option>
            <option value="Brakes">Brakes</option>
            <option value="Electrical">Electrical</option>
            <option value="Engine Parts">Engine Parts</option>
          </Select>
        </div>
      </FilterBar>

      <Card>
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              title="No inventory records found"
              description="No spare parts match your search or category filter."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearchQuery('');
                setCategoryFilter('ALL');
              }}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Part &amp; Supplier</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Bin</TableHead>
                  <TableHead className="text-right">Selling</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono font-bold text-[#0F172A] whitespace-nowrap">
                      {item.partNumber}
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold block text-[#111827]">{item.name}</span>
                      <span className="text-[11px] text-[#64748B]">{item.supplier}</span>
                    </TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            item.stockLevel === 'IN_STOCK'
                              ? 'success'
                              : item.stockLevel === 'LOW_STOCK'
                                ? 'warning'
                                : 'error'
                          }
                        >
                          {item.quantityInStock} qty
                        </Badge>
                        <span className="text-[11px] text-[#64748B] tabular-nums">
                          min {item.reorderLevel}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-[#64748B] whitespace-nowrap">
                      {item.shelfLocation}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold tabular-nums">
                      {formatPaise(item.unitPricePaise)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-[#64748B] tabular-nums">
                      {formatPaise(item.costPricePaise)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Inventory SKU"
        description="Register a spare part or consumable into workshop stock"
      >
        <form onSubmit={handleCreateItem} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="inv-sku">Part SKU *</Label>
              <Input
                id="inv-sku"
                required
                placeholder="e.g. SRM-OIL-0W20"
                value={newItem.partNumber}
                onChange={(e) => setNewItem({ ...newItem, partNumber: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="inv-cat">Category</Label>
              <Select
                id="inv-cat"
                value={newItem.category}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    category: e.target.value as MockInventoryItem['category'],
                  })
                }
              >
                <option value="Oils & Fluids">Oils &amp; Fluids</option>
                <option value="Filters">Filters</option>
                <option value="Brakes">Brakes</option>
                <option value="Electrical">Electrical</option>
                <option value="Engine Parts">Engine Parts</option>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="inv-name">Component Name *</Label>
            <Input
              id="inv-name"
              required
              placeholder="e.g. Motul 0W-20 Full Synthetic Oil (3.5L)"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="inv-stock">Initial Stock *</Label>
              <Input
                id="inv-stock"
                type="number"
                required
                value={newItem.stock}
                onChange={(e) => setNewItem({ ...newItem, stock: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="inv-reorder">Reorder Threshold *</Label>
              <Input
                id="inv-reorder"
                type="number"
                required
                value={newItem.reorder}
                onChange={(e) => setNewItem({ ...newItem, reorder: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="inv-sell">Selling Price (₹) *</Label>
              <Input
                id="inv-sell"
                type="number"
                required
                value={newItem.unitPrice}
                onChange={(e) => setNewItem({ ...newItem, unitPrice: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="inv-cost">Cost Price (₹) *</Label>
              <Input
                id="inv-cost"
                type="number"
                required
                value={newItem.costPrice}
                onChange={(e) => setNewItem({ ...newItem, costPrice: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="inv-sup">Supplier</Label>
              <Input
                id="inv-sup"
                value={newItem.supplier}
                onChange={(e) => setNewItem({ ...newItem, supplier: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="inv-bin">Shelf Bin</Label>
              <Input
                id="inv-bin"
                value={newItem.shelf}
                onChange={(e) => setNewItem({ ...newItem, shelf: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Save SKU
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
