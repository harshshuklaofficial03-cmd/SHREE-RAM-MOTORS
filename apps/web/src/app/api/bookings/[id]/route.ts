import mongoose from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, isMongoConfigured } from '@/lib/db/mongodb';
import { BookingModel, BookingStatus } from '@/lib/db/models/booking.model';
import { requireAuth } from '@/lib/auth/session';

const VALID_STATUSES: BookingStatus[] = [
  'pending',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
];

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await requireAuth(['OWNER', 'SUPERVISOR']);
  if ('errorResponse' in auth) {
    return auth.errorResponse;
  }

  const { id } = params;

  if (!isMongoConfigured()) {
    return NextResponse.json({
      success: true,
      data: {
        id,
        status: 'pending',
        isPersisted: false,
        note: 'MongoDB is pending configuration. Running in demo mode.',
      },
      error: null,
    });
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: { code: 'INVALID_ID', message: 'Invalid booking ID format' },
      },
      { status: 400 },
    );
  }

  try {
    await connectToDatabase();
    const booking = await BookingModel.findById(id)
      .populate('customerId')
      .populate('vehicleId')
      .lean();

    if (!booking) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'NOT_FOUND', message: `Booking with ID ${id} not found` },
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: booking,
      error: null,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to retrieve booking';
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

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const auth = await requireAuth(['OWNER', 'SUPERVISOR']);
  if ('errorResponse' in auth) {
    return auth.errorResponse;
  }

  const { id } = params;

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
    const { status, notes } = body;

    if (status !== undefined && (typeof status !== 'string' || !VALID_STATUSES.includes(status as BookingStatus))) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'INVALID_STATUS',
            message: `Invalid booking status. Allowed: ${VALID_STATUSES.join(', ')}`,
          },
        },
        { status: 400 },
      );
    }

    if (notes !== undefined && notes !== null && typeof notes !== 'string') {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'VALIDATION_FAILED', message: 'Notes must be a string or null' },
        },
        { status: 400 },
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json({
        success: true,
        data: {
          id,
          status: (status as BookingStatus) || 'confirmed',
          notes: notes || undefined,
          isPersisted: false,
          note: 'MongoDB is pending configuration. Status updated in demo mode.',
        },
        error: null,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'INVALID_ID', message: 'Invalid booking ID format' },
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const updateFields: Record<string, unknown> = {};
    if (status) {
      updateFields.status = status;
      if (status === 'confirmed') {
        updateFields.confirmedBy = auth.session.userId;
      }
    }
    if (notes !== undefined) {
      updateFields.notes = notes;
    }

    const updatedBooking = await BookingModel.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true },
    )
      .populate('customerId', 'fullName phone')
      .populate('vehicleId', 'registrationNumber make model');

    if (!updatedBooking) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'NOT_FOUND', message: `Booking with ID ${id} not found` },
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedBooking,
      error: null,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update booking';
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
