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
    unitPrice: 500, // ₹
    costPrice: 350, // ₹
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
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER & ACTIONS ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">
            Spare Parts & Inventory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track OEM replacement components, fluids, consumables, and replenishment alerts.
          </p>
        </div>

        <Button variant="accent" size="sm" onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          Add Part SKU
        </Button>
      </div>

      {/* ── LOW STOCK WARNING BANNER (IF ANY) ─────────────── */}
      {lowStockCount > 0 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-amber-900 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-200/80 flex items-center justify-center text-amber-800 shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold block">
                {lowStockCount} Inventory Item{lowStockCount > 1 ? 's' : ''} at or below Reorder
                Threshold
              </span>
              <span className="text-[11px] text-amber-700">
                Replenish critical consumables to prevent workshop job card delays.
              </span>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="border-amber-300 bg-amber-100/60 hover:bg-amber-100 text-amber-900 text-xs shrink-0"
            onClick={() => setCategoryFilter('ALL')}
          >
            Review Reorders
          </Button>
        </div>
      )}

      {/* ── SEARCH & CATEGORY FILTERS ─────────────────────── */}
      <Card className="p-4 border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <Input
              placeholder="Search by part number (SRM-...), component name, or supplier..."
              className="pl-9 text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs"
            >
              <option value="ALL">All Categories ({inventory.length})</option>
              <option value="Oils & Fluids">Oils & Fluids</option>
              <option value="Filters">Filters</option>
              <option value="Brakes">Brakes</option>
              <option value="Electrical">Electrical</option>
              <option value="Engine Parts">Engine Parts</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* ── INVENTORY TABLE ───────────────────────────────── */}
      <Card className="border-slate-200">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              title="No inventory records found"
              description="No spare parts match your search or category."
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
                  <TableHead>Part SKU / Number</TableHead>
                  <TableHead>Component Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Stock Level</TableHead>
                  <TableHead>Shelf Location</TableHead>
                  <TableHead className="text-right">Selling Price</TableHead>
                  <TableHead className="text-right">Cost Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono font-bold text-xs text-[#1B2A4A]">
                      {item.partNumber}
                    </TableCell>
                    <TableCell>
                      <span className="font-bold block text-xs text-slate-900">{item.name}</span>
                      <span className="text-[11px] text-slate-400">{item.supplier}</span>
                    </TableCell>
                    <TableCell className="text-xs text-slate-700">{item.category}</TableCell>
                    <TableCell>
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
                          {item.quantityInStock} in stock
                        </Badge>
                        <span className="text-[10px] text-slate-400">
                          (min {item.reorderLevel})
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-slate-600">
                      {item.shelfLocation}
                    </TableCell>
                    <TableCell className="text-right font-mono font-bold text-xs text-slate-900">
                      {formatPaise(item.unitPricePaise)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs text-slate-500">
                      {formatPaise(item.costPricePaise)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ── ADD INVENTORY ITEM MODAL ──────────────────────── */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Inventory Item"
        description="Register an OEM spare part or fluid into workshop stock"
      >
        <form onSubmit={handleCreateItem} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Part SKU / Number *</Label>
              <Input
                required
                placeholder="e.g. SRM-OIL-0W20"
                value={newItem.partNumber}
                onChange={(e) => setNewItem({ ...newItem, partNumber: e.target.value })}
              />
            </div>
            <div>
              <Label>Category</Label>
              <Select
                value={newItem.category}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    category: e.target.value as MockInventoryItem['category'],
                  })
                }
              >
                <option value="Oils & Fluids">Oils & Fluids</option>
                <option value="Filters">Filters</option>
                <option value="Brakes">Brakes</option>
                <option value="Electrical">Electrical</option>
                <option value="Engine Parts">Engine Parts</option>
              </Select>
            </div>
          </div>

          <div>
            <Label>Component Name & Description *</Label>
            <Input
              required
              placeholder="e.g. Motul 0W-20 Full Synthetic Oil (3.5L)"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Initial Quantity In Stock *</Label>
              <Input
                type="number"
                required
                value={newItem.stock}
                onChange={(e) => setNewItem({ ...newItem, stock: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>Reorder Threshold Alert</Label>
              <Input
                type="number"
                required
                value={newItem.reorder}
                onChange={(e) => setNewItem({ ...newItem, reorder: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Selling Price to Customer (₹) *</Label>
              <Input
                type="number"
                required
                value={newItem.unitPrice}
                onChange={(e) => setNewItem({ ...newItem, unitPrice: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>Purchase / Cost Price (₹) *</Label>
              <Input
                type="number"
                required
                value={newItem.costPrice}
                onChange={(e) => setNewItem({ ...newItem, costPrice: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>OEM Supplier / Distributor</Label>
              <Input
                placeholder="e.g. Castrol Distributor"
                value={newItem.supplier}
                onChange={(e) => setNewItem({ ...newItem, supplier: e.target.value })}
              />
            </div>
            <div>
              <Label>Shelf Location Bin</Label>
              <Input
                placeholder="e.g. Rack B-4"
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
              Save Inventory Item
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
