import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, isMongoConfigured } from '@/lib/db/mongodb';
import { VehicleModel } from '@/lib/db/models/vehicle.model';
import { CustomerModel } from '@/lib/db/models/customer.model';
import { requireAuth } from '@/lib/auth/session';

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
    const limit = Math.min(Number(url.searchParams.get('limit')) || 20, 100);
    const page = Math.max(Number(url.searchParams.get('page')) || 1, 1);
    const skip = (page - 1) * limit;
    const query = url.searchParams.get('q')?.trim();
    const customerId = url.searchParams.get('customerId')?.trim();

    const filter: Record<string, unknown> = {};
    if (customerId) {
      filter.customerId = customerId;
    }
    if (query) {
      filter.$or = [
        { registrationNumber: { $regex: query, $options: 'i' } },
        { model: { $regex: query, $options: 'i' } },
        { make: { $regex: query, $options: 'i' } },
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

    if (!registrationNumber || !registrationNumber.trim()) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'VALIDATION_FAILED', message: 'Vehicle registration number is required' },
        },
        { status: 400 },
      );
    }

    if (!make || !model) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'VALIDATION_FAILED', message: 'Vehicle make and model are required' },
        },
        { status: 400 },
      );
    }

    const cleanReg = String(registrationNumber).trim().toUpperCase();

    if (!isMongoConfigured()) {
      return NextResponse.json({
        success: true,
        data: {
          id: `veh-demo-${Date.now()}`,
          registrationNumber: cleanReg,
          make,
          model,
          year: year || new Date().getFullYear(),
          fuelType: fuelType || 'PETROL',
          isPersisted: false,
          note: 'MongoDB is pending configuration. Vehicle registered in demo mode.',
        },
        error: null,
      });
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

    // Verify customer exists if customerId provided
    if (customerId) {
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
    }

    const vehicle = await VehicleModel.create({
      customerId,
      registrationNumber: cleanReg,
      make: make.trim(),
      model: model.trim(),
      year: Number(year) || new Date().getFullYear(),
      fuelType: fuelType || 'PETROL',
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
