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
import { DashboardPageHeader, FilterBar } from '@/components/dashboard/dashboard-ui';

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
      lastServiceDate: new Date().toISOString().split('T')[0] || '2026-12-08',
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
    <div className="space-y-5 animate-fade-in">
      <DashboardPageHeader
        title="Vehicles"
        description="Registered customer automobiles, fuel types, and recorded odometer history."
        actions={
          <Button variant="accent" size="sm" onClick={() => setIsAddModalOpen(true)}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Register Vehicle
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
            aria-label="Search vehicles"
            placeholder="Search by registration plate, make, model, or owner..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="sm:col-span-4">
          <Select
            aria-label="Filter by fuel type"
            value={fuelFilter}
            onChange={(e) => setFuelFilter(e.target.value)}
          >
            <option value="ALL">All Fuel Types ({vehicles.length})</option>
            <option value="PETROL">Petrol</option>
            <option value="DIESEL">Diesel</option>
            <option value="CNG">CNG</option>
            <option value="ELECTRIC">Electric</option>
            <option value="HYBRID">Hybrid</option>
          </Select>
        </div>
      </FilterBar>

      <Card>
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
                  <TableHead>Registration</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Powertrain</TableHead>
                  <TableHead>Odometer</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Last Service</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((v) => (
                  <TableRow key={v.id}>
                    <TableCell className="whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#0F172A] text-white font-mono font-bold text-xs">
                        <span className="text-[9px] text-[#FB923C]">IND</span>
                        {v.registrationNumber}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold block text-[#111827]">
                        {v.make} {v.model}
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        {v.year} · {v.color}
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
                      >
                        {v.fuelType}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono font-semibold tabular-nums whitespace-nowrap">
                      {v.odometerKm.toLocaleString('en-IN')} km
                    </TableCell>
                    <TableCell>
                      <span className="font-semibold block text-[#111827]">{v.ownerName}</span>
                      <span className="text-[11px] text-[#64748B] font-mono">{v.ownerPhone}</span>
                    </TableCell>
                    <TableCell className="text-[#64748B] whitespace-nowrap">
                      {v.lastServiceDate}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelectedVehicle(v)}>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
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

      {selectedVehicle && (
        <Modal
          isOpen={Boolean(selectedVehicle)}
          onClose={() => setSelectedVehicle(null)}
          title={selectedVehicle.registrationNumber}
          description={`${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.year})`}
        >
          <div className="space-y-4 text-xs">
            <dl className="p-4 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-[#64748B]">Registered Owner</dt>
                <dd className="font-bold text-sm text-[#0F172A] mt-0.5">
                  {selectedVehicle.ownerName}
                </dd>
                <dd className="text-[#64748B] font-mono">{selectedVehicle.ownerPhone}</dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Recorded Odometer</dt>
                <dd className="font-mono text-sm font-bold text-[#0F172A] tabular-nums mt-0.5">
                  {selectedVehicle.odometerKm.toLocaleString('en-IN')} km
                </dd>
              </div>
            </dl>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-md border border-[#E2E8F0]">
                <span className="text-[#64748B] block">Fuel</span>
                <span className="font-bold text-[#0F172A]">{selectedVehicle.fuelType}</span>
              </div>
              <div className="p-3 rounded-md border border-[#E2E8F0]">
                <span className="text-[#64748B] block">Color</span>
                <span className="font-semibold text-[#111827]">{selectedVehicle.color}</span>
              </div>
              <div className="p-3 rounded-md border border-[#E2E8F0]">
                <span className="text-[#64748B] block">Last Service</span>
                <span className="font-semibold text-[#111827]">
                  {selectedVehicle.lastServiceDate}
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register Vehicle"
        description="Add a customer automobile to the workshop registry"
      >
        <form onSubmit={handleCreateVehicle} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="veh-reg">Registration Number *</Label>
              <Input
                id="veh-reg"
                required
                placeholder="e.g. UP 70 AB 9999"
                value={newVehicle.regNo}
                onChange={(e) => setNewVehicle({ ...newVehicle, regNo: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="veh-fuel">Fuel Type</Label>
              <Select
                id="veh-fuel"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="veh-make">Make *</Label>
              <Input
                id="veh-make"
                required
                placeholder="e.g. Maruti Suzuki"
                value={newVehicle.make}
                onChange={(e) => setNewVehicle({ ...newVehicle, make: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="veh-model">Model &amp; Variant *</Label>
              <Input
                id="veh-model"
                required
                placeholder="e.g. Brezza ZXi"
                value={newVehicle.model}
                onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label htmlFor="veh-year">Year</Label>
              <Input
                id="veh-year"
                type="number"
                value={newVehicle.year}
                onChange={(e) => setNewVehicle({ ...newVehicle, year: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label htmlFor="veh-color">Color</Label>
              <Input
                id="veh-color"
                value={newVehicle.color}
                onChange={(e) => setNewVehicle({ ...newVehicle, color: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="veh-odo">Odometer (km)</Label>
              <Input
                id="veh-odo"
                type="number"
                value={newVehicle.odometer}
                onChange={(e) =>
                  setNewVehicle({ ...newVehicle, odometer: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="veh-owner">Owner Name *</Label>
              <Input
                id="veh-owner"
                required
                value={newVehicle.owner}
                onChange={(e) => setNewVehicle({ ...newVehicle, owner: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="veh-phone">Owner Phone *</Label>
              <Input
                id="veh-phone"
                type="tel"
                required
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
