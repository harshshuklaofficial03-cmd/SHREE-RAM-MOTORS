import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  connectToDatabase,
  requireStorageMode,
  toApiErrorResponse,
} from '@/lib/db/mongodb';
import { BookingModel } from '@/lib/db/models/booking.model';
import { CustomerModel } from '@/lib/db/models/customer.model';
import { VehicleModel, FuelType } from '@/lib/db/models/vehicle.model';
import { requireAuth } from '@/lib/auth/session';
import { PERMISSIONS } from '@/lib/auth/permissions';
import { getDemoStore } from '@/lib/services/workshop-store';

const ALLOWED_FUEL_TYPES = new Set<FuelType>(['PETROL', 'DIESEL', 'CNG', 'ELECTRIC', 'HYBRID']);

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: { code: 'INVALID_JSON', message: 'Request body must be valid JSON' },
      },
      { status: 400 },
    );
  }

  try {
    const {
      customerName,
      customerPhone,
      registrationNumber,
      carModel,
      fuelType,
      serviceCategory,
      preferredDate,
      preferredTimeSlot,
      notes,
    } = body;

    const cleanName = typeof customerName === 'string' ? customerName.trim() : '';
    const cleanReg = typeof registrationNumber === 'string' ? registrationNumber.trim().toUpperCase() : '';
    const cleanCarModel = typeof carModel === 'string' ? carModel.trim() : '';
    const cleanDate = typeof preferredDate === 'string' ? preferredDate.trim() : '';
    const cleanSlot = typeof preferredTimeSlot === 'string' ? preferredTimeSlot.trim() : '';
    const cleanService =
      typeof serviceCategory === 'string' && serviceCategory.trim()
        ? serviceCategory.trim()
        : 'General Service';
    const cleanNotes = typeof notes === 'string' && notes.trim() ? notes.trim() : undefined;

    // Required fields validation
    if (!cleanName || !customerPhone || !cleanReg || !cleanCarModel || !cleanDate || !cleanSlot) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'VALIDATION_FAILED',
            message: 'All required booking fields must be provided',
          },
        },
        { status: 400 },
      );
    }

    const digits = String(customerPhone).replace(/\D/g, '');
    const cleanPhone = digits.length >= 10 ? digits.slice(-10) : digits;
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'VALIDATION_FAILED',
            message: 'A valid 10-digit Indian mobile number is required',
          },
        },
        { status: 400 },
      );
    }

    const normalizedFuelRaw =
      typeof fuelType === 'string' && fuelType.trim() ? fuelType.trim().toUpperCase() : 'PETROL';
    if (!ALLOWED_FUEL_TYPES.has(normalizedFuelRaw as FuelType)) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'VALIDATION_FAILED',
            message: 'Invalid fuelType. Allowed: PETROL, DIESEL, CNG, ELECTRIC, HYBRID',
          },
        },
        { status: 400 },
      );
    }
    const normalizedFuel = normalizedFuelRaw as FuelType;

    const mode = await requireStorageMode();
    let bookingCode = `SRM-BK-${crypto.randomInt(100000, 999999)}`;

    if (mode === 'demo') {
      // Explicit development demo mode only (ALLOW_DEMO_MODE=true)
      const store = getDemoStore();
      store.bookings.unshift({
        id: `bk-${Date.now()}`,
        bookingCode,
        customerName: cleanName,
        customerPhone: `+91 ${cleanPhone.slice(0, 5)} ${cleanPhone.slice(5)}`,
        registrationNumber: cleanReg,
        carModel: `${cleanCarModel} (${normalizedFuel})`,
        serviceCategory: cleanService,
        preferredDate: cleanDate,
        preferredTimeSlot: cleanSlot,
        notes: cleanNotes || '',
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      });

      return NextResponse.json({
        success: true,
        data: {
          bookingCode,
          customerName: cleanName,
          registrationNumber: cleanReg,
          preferredDate: cleanDate,
          preferredTimeSlot: cleanSlot,
          status: 'pending',
          isPersisted: false,
          note: 'Booking recorded in development demo mode.',
        },
        error: null,
      });
    }

    await connectToDatabase();

    // Ensure unique booking code
    for (let attempt = 0; attempt < 5; attempt++) {
      const exists = await BookingModel.exists({ bookingCode });
      if (!exists) break;
      bookingCode = `SRM-BK-${crypto.randomInt(100000, 999999)}`;
    }

    // 1. Find or create Customer (normalized 10-digit phone)
    let customer = await CustomerModel.findOne({ phone: cleanPhone });
    if (!customer) {
      customer = await CustomerModel.create({
        fullName: cleanName,
        phone: cleanPhone,
      });
    }

    // 2. Find or create Vehicle
    let vehicle = await VehicleModel.findOne({ registrationNumber: cleanReg });
    if (!vehicle) {
      vehicle = await VehicleModel.create({
        customerId: customer._id,
        registrationNumber: cleanReg,
        make: cleanCarModel.split(/\s+/)[0] || 'Unknown',
        model: cleanCarModel,
        year: new Date().getFullYear(),
        fuelType: normalizedFuel,
      });
    }

    // 3. Create Booking
    const booking = await BookingModel.create({
      bookingCode,
      customerId: customer._id,
      vehicleId: vehicle._id,
      customerName: cleanName,
      customerPhone: cleanPhone,
      registrationNumber: cleanReg,
      carModel: cleanCarModel,
      fuelType: normalizedFuel,
      serviceCategory: cleanService,
      preferredDate: cleanDate,
      preferredTimeSlot: cleanSlot,
      notes: cleanNotes,
      status: 'pending',
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: booking._id.toString(),
          bookingCode: booking.bookingCode,
          status: booking.status,
          customerName: booking.customerName,
          registrationNumber: booking.registrationNumber,
          preferredDate: booking.preferredDate,
          preferredTimeSlot: booking.preferredTimeSlot,
          isPersisted: true,
        },
        error: null,
      },
      { status: 201 },
    );
  } catch (err: unknown) {
    return toApiErrorResponse(err, 'Failed to create booking');
  }
}

export async function GET(request: NextRequest) {
  // Protect GET endpoint — requires Owner or Manager with BOOKINGS_MANAGE permission
  const auth = await requireAuth(['OWNER', 'SUPERVISOR'], PERMISSIONS.BOOKINGS_MANAGE);
  if ('errorResponse' in auth) {
    return auth.errorResponse;
  }

  try {
    const mode = await requireStorageMode();
    if (mode === 'demo') {
      const store = getDemoStore();
      return NextResponse.json({
        success: true,
        data: {
          items: store.bookings,
          total: store.bookings.length,
          isPersisted: false,
          note: 'Running in development demo mode.',
        },
        error: null,
      });
    }

    await connectToDatabase();
    const url = new URL(request.url);
    const limit = Math.max(1, Math.min(Number(url.searchParams.get('limit')) || 20, 100));
    const page = Math.max(Number(url.searchParams.get('page')) || 1, 1);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      BookingModel.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('customerId')
        .populate('vehicleId')
        .lean(),
      BookingModel.countDocuments(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        items,
        total,
        page,
        limit,
        isPersisted: true,
      },
      error: null,
    });
  } catch (err: unknown) {
    return toApiErrorResponse(err, 'Failed to fetch bookings');
  }
}
