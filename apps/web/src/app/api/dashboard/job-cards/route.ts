import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { PERMISSIONS } from '@/lib/auth/permissions';
import { toApiErrorResponse } from '@/lib/db/mongodb';
import {
  createDashboardJobCard,
  listDashboardJobCards,
  updateDashboardJobCard,
  WorkshopOperationError,
} from '@/lib/services/workshop-data';

export async function GET(request: NextRequest) {
  const auth = await requireAuth(['OWNER', 'SUPERVISOR'], PERMISSIONS.JOB_CARDS_MANAGE);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const searchParams = new URL(request.url).searchParams;
    const statusFilter = searchParams.get('status') ?? undefined;
    const page = Number(searchParams.get('page')) || undefined;
    const limit = Number(searchParams.get('limit')) || undefined;
    const data = await listDashboardJobCards({
      statusFilter,
      role: auth.session.role,
      page,
      limit,
    });
    return NextResponse.json({ success: true, data, error: null });
  } catch (err: unknown) {
    return toApiErrorResponse(err, 'Failed to load job cards');
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(['OWNER', 'SUPERVISOR'], PERMISSIONS.JOB_CARDS_MANAGE);
  if ('errorResponse' in auth) return auth.errorResponse;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, data: null, error: { code: 'INVALID_JSON', message: 'Invalid JSON body' } },
      { status: 400 },
    );
  }

  const registrationNumber =
    typeof body.registrationNumber === 'string' ? body.registrationNumber.trim().toUpperCase() : '';
  const carModel = typeof body.carModel === 'string' ? body.carModel.trim() : '';
  const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
  const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
  const odometerIn = Number(body.odometerIn) || 0;
  const bayNumber =
    typeof body.bayNumber === 'string' && body.bayNumber.trim()
      ? body.bayNumber.trim()
      : 'Bay 1 (Mechanical Lift)';
  const complaintNotes = typeof body.complaintNotes === 'string' ? body.complaintNotes.trim() : '';
  const assignedMechanicName =
    typeof body.assignedMechanicName === 'string' && body.assignedMechanicName.trim()
      ? body.assignedMechanicName.trim()
      : undefined;

  if (!registrationNumber || !carModel || !customerName) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Vehicle registration, model, and customer name are required',
        },
      },
      { status: 400 },
    );
  }

  try {
    const created = await createDashboardJobCard(
      {
        registrationNumber,
        carModel,
        customerName,
        customerPhone,
        odometerIn,
        bayNumber,
        complaintNotes,
        assignedMechanicName,
      },
      auth.session,
    );
    return NextResponse.json({ success: true, data: created, error: null }, { status: 201 });
  } catch (err: unknown) {
    if (err instanceof WorkshopOperationError) {
      return NextResponse.json(
        { success: false, data: null, error: { code: err.code, message: err.message } },
        { status: err.status },
      );
    }
    return toApiErrorResponse(err, 'Failed to create job card');
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAuth(['OWNER', 'SUPERVISOR'], PERMISSIONS.JOB_CARDS_MANAGE);
  if ('errorResponse' in auth) return auth.errorResponse;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, data: null, error: { code: 'INVALID_JSON', message: 'Invalid JSON body' } },
      { status: 400 },
    );
  }

  try {
    const updated = await updateDashboardJobCard(body, auth.session);
    return NextResponse.json({ success: true, data: updated, error: null });
  } catch (err: unknown) {
    if (err instanceof WorkshopOperationError) {
      return NextResponse.json(
        { success: false, data: null, error: { code: err.code, message: err.message } },
        { status: err.status },
      );
    }
    return toApiErrorResponse(err, 'Failed to update job card');
  }
}
