import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, isMongoConfigured } from '@/lib/db/mongodb';
import { BookingModel } from '@/lib/db/models/booking.model';
import { CustomerModel } from '@/lib/db/models/customer.model';
import { VehicleModel } from '@/lib/db/models/vehicle.model';
import { requireAuth } from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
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

    // Required fields validation
    if (
      !customerName ||
      !customerPhone ||
      !registrationNumber ||
      !carModel ||
      !preferredDate ||
      !preferredTimeSlot
    ) {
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

    const cleanPhone = String(customerPhone).replace(/\D/g, '');
    const cleanReg = String(registrationNumber).trim().toUpperCase();
    const bookingCode = `SRM-BK-${Math.floor(1000 + Math.random() * 9000)}`;

    if (!isMongoConfigured()) {
      // Graceful response when MongoDB URI is not yet set
      return NextResponse.json({
        success: true,
        data: {
          bookingCode,
          customerName,
          registrationNumber: cleanReg,
          preferredDate,
          preferredTimeSlot,
          status: 'pending',
          isPersisted: false,
          note: 'MongoDB connection pending configuration; booking simulated in demo mode.',
        },
        error: null,
      });
    }

    await connectToDatabase();

    // 1. Find or create Customer
    let customer = await CustomerModel.findOne({ phone: cleanPhone });
    if (!customer) {
      customer = await CustomerModel.create({
        fullName: customerName.trim(),
        phone: cleanPhone,
      });
    }

    // 2. Find or create Vehicle
    let vehicle = await VehicleModel.findOne({ registrationNumber: cleanReg });
    if (!vehicle) {
      vehicle = await VehicleModel.create({
        customerId: customer._id,
        registrationNumber: cleanReg,
        make: carModel.split(' ')[0] || 'Unknown',
        model: carModel,
        year: new Date().getFullYear(),
        fuelType: fuelType || 'PETROL',
      });
    }

    // 3. Create Booking
    const booking = await BookingModel.create({
      bookingCode,
      customerId: customer._id,
      vehicleId: vehicle._id,
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      registrationNumber: cleanReg,
      carModel,
      fuelType: fuelType || 'PETROL',
      serviceCategory: serviceCategory || 'General Service',
      preferredDate,
      preferredTimeSlot,
      notes: notes || null,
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
    const message = err instanceof Error ? err.message : 'Failed to create booking';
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

export async function GET(request: NextRequest) {
  // Protect GET endpoint — requires Owner or Supervisor role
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
        note: 'MongoDB connection pending configuration.',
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
    const message = err instanceof Error ? err.message : 'Failed to fetch bookings';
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
