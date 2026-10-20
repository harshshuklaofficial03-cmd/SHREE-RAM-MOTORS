'use client';

import * as React from 'react';
import { INITIAL_VEHICLES, MockVehicle } from '@/lib/mock-data';
import { Search, Plus, Eye } from 'lucide-react';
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

export default function VehiclesPage() {
  const [vehicles, setVehicles] = React.useState<MockVehicle[]>(INITIAL_VEHICLES);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [fuelFilter, setFuelFilter] = React.useState('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false);
  const [selectedVehicle, setSelectedVehicle] = React.useState<MockVehicle | null>(null);

  const filtered = vehicles.filter((v) => {
    const matchesSearch =
      v.registrationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.ownerName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFuel = fuelFilter === 'ALL' || v.fuelType === fuelFilter;

    return matchesSearch && matchesFuel;
  });

  const [newVehicle, setNewVehicle] = React.useState({
    regNo: '',
    make: '',
    model: '',
    year: 2023,
    fuelType: 'PETROL' as MockVehicle['fuelType'],
    color: 'Silver Metallic',
    odometer: 25000,
    owner: '',
    phone: '',
  });

  const handleCreateVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    const created: MockVehicle = {
      id: `veh-${Date.now()}`,
      registrationNumber: newVehicle.regNo.toUpperCase(),
      make: newVehicle.make,
      model: newVehicle.model,
      year: Number(newVehicle.year),
      fuelType: newVehicle.fuelType,
      color: newVehicle.color,
      odometerKm: Number(newVehicle.odometer),
      ownerName: newVehicle.owner,
      ownerPhone: newVehicle.phone,
      lastServiceDate: new Date().toISOString().split('T')[0] || '2026-10-19',
    };
    setVehicles([created, ...vehicles]);
    setIsAddModalOpen(false);
    setNewVehicle({
      regNo: '',
      make: '',
      model: '',
      year: 2023,
      fuelType: 'PETROL',
      color: 'Silver Metallic',
      odometer: 25000,
      owner: '',
      phone: '',
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── HEADER & ACTIONS ──────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1B2A4A] tracking-tight">
            Vehicle Fleet Registry
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Registered customer automobiles, powertrain specifications, and odometer readings.
          </p>
        </div>

        <Button variant="accent" size="sm" onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-1.5" />
          Register Vehicle
        </Button>
      </div>

      {/* ── SEARCH & FILTER ───────────────────────────────── */}
      <Card className="p-4 border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <Input
              placeholder="Search by registration plate, make, model, or owner..."
              className="pl-9 text-xs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="sm:col-span-4">
            <Select
              value={fuelFilter}
              onChange={(e) => setFuelFilter(e.target.value)}
              className="text-xs"
            >
              <option value="ALL">All Fuel Types ({vehicles.length})</option>
              <option value="PETROL">Petrol</option>
              <option value="DIESEL">Diesel</option>
              <option value="CNG">CNG</option>
              <option value="ELECTRIC">Electric</option>
              <option value="HYBRID">Hybrid</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* ── VEHICLES TABLE ────────────────────────────────── */}
      <Card className="border-slate-200">
        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <EmptyState
              title="No vehicles found"
              description="No vehicle records match your search criteria."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearchQuery('');
                setFuelFilter('ALL');
              }}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Registration Plate</TableHead>
                  <TableHead>Vehicle Description</TableHead>
                  <TableHead>Powertrain</TableHead>
                  <TableHead>Odometer</TableHead>
                  <TableHead>Registered Owner</TableHead>
                  <TableHead>Last Service</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell>
                      {/* Indian registration plate visual */}
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 text-white font-mono font-black text-xs tracking-wider border border-slate-700 shadow-sm">
                        <span className="text-[9px] text-[#E8701A] font-bold">IND</span>
                        <span>{v.registrationNumber}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-bold block text-xs text-slate-900">
                        {v.make} {v.model}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {v.year} • {v.color}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          v.fuelType === 'DIESEL'
                            ? 'warning'
                            : v.fuelType === 'ELECTRIC'
                              ? 'success'
                              : 'default'
                        }
                        className="text-xs font-semibold"
                      >
                        {v.fuelType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs font-bold text-slate-800">
                        {v.odometerKm.toLocaleString('en-IN')} km
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold block text-xs text-slate-900">
                        {v.ownerName}
                      </span>
                      <span className="text-[11px] text-slate-400">{v.ownerPhone}</span>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">{v.lastServiceDate}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelectedVehicle(v)}>
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* ── VEHICLE DETAILS MODAL ─────────────────────────── */}
      {selectedVehicle && (
        <Modal
          isOpen={Boolean(selectedVehicle)}
          onClose={() => setSelectedVehicle(null)}
          title={`Vehicle: ${selectedVehicle.registrationNumber}`}
          description={`${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.year})`}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 gap-4">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Registered Owner
                </span>
                <span className="font-bold text-slate-800 text-sm block">
                  {selectedVehicle.ownerName}
                </span>
                <span className="text-slate-600 font-mono">{selectedVehicle.ownerPhone}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Recorded Odometer
                </span>
                <span className="font-mono text-sm font-bold text-[#1B2A4A]">
                  {selectedVehicle.odometerKm.toLocaleString('en-IN')} km
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Fuel Type
                </span>
                <span className="text-sm font-bold text-slate-800">{selectedVehicle.fuelType}</span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Color</span>
                <span className="text-sm font-semibold text-slate-800">
                  {selectedVehicle.color}
                </span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Last Serviced
                </span>
                <span className="text-sm font-semibold text-slate-800">
                  {selectedVehicle.lastServiceDate}
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ── ADD VEHICLE MODAL ─────────────────────────────── */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register New Vehicle"
        description="Add a customer car into the workshop fleet database"
      >
        <form onSubmit={handleCreateVehicle} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Registration Number *</Label>
              <Input
                required
                placeholder="e.g. DL 01 AB 9999"
                value={newVehicle.regNo}
                onChange={(e) => setNewVehicle({ ...newVehicle, regNo: e.target.value })}
              />
            </div>
            <div>
              <Label>Fuel Type</Label>
              <Select
                value={newVehicle.fuelType}
                onChange={(e) =>
                  setNewVehicle({
                    ...newVehicle,
                    fuelType: e.target.value as MockVehicle['fuelType'],
                  })
                }
              >
                <option value="PETROL">Petrol</option>
                <option value="DIESEL">Diesel</option>
                <option value="CNG">CNG</option>
                <option value="ELECTRIC">Electric</option>
                <option value="HYBRID">Hybrid</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Vehicle Make *</Label>
              <Input
                required
                placeholder="e.g. Maruti Suzuki / Hyundai"
                value={newVehicle.make}
                onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })}
              />
            </div>
            <div>
              <Label>Model & Variant *</Label>
              <Input
                required
                placeholder="e.g. Brezza ZXi AT"
                value={newVehicle.model}
                onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>Manufacturing Year</Label>
              <Input
                type="number"
                value={newVehicle.year}
                onChange={(e) => setNewVehicle({ ...newVehicle, year: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>Exterior Color</Label>
              <Input
                value={newVehicle.color}
                onChange={(e) => setNewVehicle({ ...newVehicle, color: e.target.value })}
              />
            </div>
            <div>
              <Label>Odometer (km)</Label>
              <Input
                type="number"
                value={newVehicle.odometer}
                onChange={(e) => setNewVehicle({ ...newVehicle, odometer: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Owner Name *</Label>
              <Input
                required
                placeholder="Customer full name"
                value={newVehicle.owner}
                onChange={(e) => setNewVehicle({ ...newVehicle, owner: e.target.value })}
              />
            </div>
            <div>
              <Label>Owner Phone *</Label>
              <Input
                required
                placeholder="Customer phone"
                value={newVehicle.phone}
                onChange={(e) => setNewVehicle({ ...newVehicle, phone: e.target.value })}
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Save Vehicle
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
