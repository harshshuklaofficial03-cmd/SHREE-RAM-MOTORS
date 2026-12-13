import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth/session';
import { PERMISSIONS } from '@/lib/auth/permissions';
import { toApiErrorResponse } from '@/lib/db/mongodb';
import type { WorkshopInvoiceDto } from '@/lib/domain-types';
import {
  createDashboardInvoice,
  listDashboardInvoices,
  updateDashboardInvoice,
  WorkshopOperationError,
} from '@/lib/services/workshop-data';

export async function GET(request: NextRequest) {
  const auth = await requireAuth(['OWNER', 'SUPERVISOR'], PERMISSIONS.INVOICES_GENERATE);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const searchParams = new URL(request.url).searchParams;
    const statusFilter = searchParams.get('status') ?? undefined;
    const page = Number(searchParams.get('page')) || undefined;
    const limit = Number(searchParams.get('limit')) || undefined;
    const data = await listDashboardInvoices(statusFilter, { page, limit });
    return NextResponse.json({ success: true, data, error: null });
  } catch (err: unknown) {
    return toApiErrorResponse(err, 'Failed to load invoices');
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(['OWNER', 'SUPERVISOR'], PERMISSIONS.INVOICES_GENERATE);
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

  const jobCardNumber = typeof body.jobCardNumber === 'string' ? body.jobCardNumber.trim() : '';
  const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
  const customerPhone = typeof body.customerPhone === 'string' ? body.customerPhone.trim() : '';
  const registrationNumber =
    typeof body.registrationNumber === 'string' ? body.registrationNumber.trim().toUpperCase() : '';
  const carModel = typeof body.carModel === 'string' ? body.carModel.trim() : '';
  const subtotalPaise = Math.max(0, Math.round(Number(body.subtotalPaise) || 0));
  const requestedDiscount = Math.max(0, Math.round(Number(body.discountPaise) || 0));
  const submitForApproval = Boolean(body.submitForApproval);

  if (!customerName || !registrationNumber || subtotalPaise <= 0) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Customer name, registration number, and valid subtotal are required',
        },
      },
      { status: 400 },
    );
  }

  try {
    const result = await createDashboardInvoice(
      {
        jobCardNumber,
        customerName,
        customerPhone,
        registrationNumber,
        carModel,
        subtotalPaise,
        discountPaise: requestedDiscount,
        submitForApproval,
      },
      auth.session,
    );
    return NextResponse.json({ success: true, data: result, error: null }, { status: 201 });
  } catch (err: unknown) {
    if (err instanceof WorkshopOperationError) {
      return NextResponse.json(
        { success: false, data: null, error: { code: err.code, message: err.message } },
        { status: err.status },
      );
    }
    return toApiErrorResponse(err, 'Failed to generate invoice');
  }
}

export async function PATCH(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, data: null, error: { code: 'INVALID_JSON', message: 'Invalid JSON body' } },
      { status: 400 },
    );
  }

  const action = typeof body.action === 'string' ? body.action.toUpperCase() : 'UPDATE_STATUS';
  const id = typeof body.id === 'string' ? body.id : '';

  try {
    if (action === 'APPROVE_DISCOUNT' || action === 'REJECT_DISCOUNT') {
      const auth = await requireAuth(['OWNER'], PERMISSIONS.DISCOUNT_APPROVE);
      if ('errorResponse' in auth) return auth.errorResponse;

      const updated = await updateDashboardInvoice(
        {
          id,
          action,
          discountPaise: typeof body.discountPaise === 'number' ? body.discountPaise : undefined,
        },
        auth.session,
      );
      return NextResponse.json({ success: true, data: updated, error: null });
    }

    const auth = await requireAuth(['OWNER', 'SUPERVISOR'], PERMISSIONS.INVOICES_GENERATE);
    if ('errorResponse' in auth) return auth.errorResponse;

    const status =
      typeof body.status === 'string'
        ? (body.status.toUpperCase() as WorkshopInvoiceDto['status'])
        : undefined;

    const updated = await updateDashboardInvoice({ id, action, status }, auth.session);
    return NextResponse.json({ success: true, data: updated, error: null });
  } catch (err: unknown) {
    if (err instanceof WorkshopOperationError) {
      return NextResponse.json(
        { success: false, data: null, error: { code: err.code, message: err.message } },
        { status: err.status },
      );
    }
    return toApiErrorResponse(err, 'Failed to update invoice');
  }
}
