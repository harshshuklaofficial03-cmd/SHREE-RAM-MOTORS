import mongoose from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, isMongoConfigured } from '@/lib/db/mongodb';
import { VehicleModel, FuelType } from '@/lib/db/models/vehicle.model';
import { CustomerModel } from '@/lib/db/models/customer.model';
import { requireAuth } from '@/lib/auth/session';
import { escapeRegex } from '@/lib/utils';

const ALLOWED_FUEL_TYPES = new Set<FuelType>(['PETROL', 'DIESEL', 'CNG', 'ELECTRIC', 'HYBRID']);

export async function GET(request: NextRequest) {
  // Protect vehicle list — requires OWNER or SUPERVISOR role
  const auth = await requireAuth(['OWNER', 'SUPERVISOR']);
  if ('errorResponse' in auth) {
    return auth.errorResponse;
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({
      success: true,
      data: {
        items: [],
        total: 0,
        isPersisted: false,
        note: 'MongoDB is pending configuration. Running in demo mode.',
      },
      error: null,
    });
  }

  try {
    await connectToDatabase();
    const url = new URL(request.url);
    const limit = Math.max(1, Math.min(Number(url.searchParams.get('limit')) || 20, 100));
    const page = Math.max(Number(url.searchParams.get('page')) || 1, 1);
    const skip = (page - 1) * limit;
    const query = url.searchParams.get('q')?.trim();
    const customerId = url.searchParams.get('customerId')?.trim();

    const filter: Record<string, unknown> = {};
    if (customerId) {
      if (!mongoose.Types.ObjectId.isValid(customerId)) {
        return NextResponse.json(
          {
            success: false,
            data: null,
            error: { code: 'INVALID_ID', message: 'Invalid customerId format' },
          },
          { status: 400 },
        );
      }
      filter.customerId = customerId;
    }
    if (query) {
      const safeQuery = escapeRegex(query);
      filter.$or = [
        { registrationNumber: { $regex: safeQuery, $options: 'i' } },
        { model: { $regex: safeQuery, $options: 'i' } },
        { make: { $regex: safeQuery, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      VehicleModel.find(filter)
        .populate('customerId', 'fullName phone city')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      VehicleModel.countDocuments(filter),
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
    const message = err instanceof Error ? err.message : 'Failed to retrieve vehicles';
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: { code: 'SERVER_ERROR', message },
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  // Protect vehicle creation — requires OWNER or SUPERVISOR role
  const auth = await requireAuth(['OWNER', 'SUPERVISOR']);
  if ('errorResponse' in auth) {
    return auth.errorResponse;
  }

  try {
    const body = await request.json();
    const {
      customerId,
      registrationNumber,
      make,
      model,
      year,
      fuelType,
      color,
      odometerKm,
    } = body;

    if (typeof registrationNumber !== 'string' || !registrationNumber.trim()) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'VALIDATION_FAILED', message: 'Vehicle registration number is required' },
        },
        { status: 400 },
      );
    }

    if (typeof make !== 'string' || !make.trim() || typeof model !== 'string' || !model.trim()) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'VALIDATION_FAILED', message: 'Vehicle make and model are required' },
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

    const cleanReg = registrationNumber.trim().toUpperCase();

    if (!isMongoConfigured()) {
      return NextResponse.json({
        success: true,
        data: {
          id: `veh-demo-${Date.now()}`,
          registrationNumber: cleanReg,
          make: make.trim(),
          model: model.trim(),
          year: Number(year) || new Date().getFullYear(),
          fuelType: normalizedFuel,
          isPersisted: false,
          note: 'MongoDB is pending configuration. Vehicle registered in demo mode.',
        },
        error: null,
      });
    }

    if (!customerId || typeof customerId !== 'string' || !mongoose.Types.ObjectId.isValid(customerId)) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'VALIDATION_FAILED', message: 'Valid customerId is required' },
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    // Check duplicate registration
    const existing = await VehicleModel.findOne({ registrationNumber: cleanReg });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'DUPLICATE_REGISTRATION',
            message: `Vehicle ${cleanReg} is already registered in the system`,
          },
        },
        { status: 409 },
      );
    }

    // Verify customer exists
    const customerExists = await CustomerModel.findById(customerId);
    if (!customerExists) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'CUSTOMER_NOT_FOUND', message: 'Referenced customer does not exist' },
        },
        { status: 404 },
      );
    }

    const vehicle = await VehicleModel.create({
      customerId,
      registrationNumber: cleanReg,
      make: make.trim(),
      model: model.trim(),
      year: Number(year) || new Date().getFullYear(),
      fuelType: normalizedFuel,
      color: color ? String(color).trim() : undefined,
      odometerKm: Number(odometerKm) > 0 ? Number(odometerKm) : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        data: vehicle,
        error: null,
      },
      { status: 201 },
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create vehicle';
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: { code: 'SERVER_ERROR', message },
      },
      { status: 500 },
    );
  }
}
