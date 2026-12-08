import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, isMongoConfigured } from '@/lib/db/mongodb';
import { CustomerModel } from '@/lib/db/models/customer.model';
import { requireAuth } from '@/lib/auth/session';
import { escapeRegex } from '@/lib/utils';

export async function GET(request: NextRequest) {
  // Protect customer list — requires OWNER or SUPERVISOR role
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

    const filter: Record<string, unknown> = {};
    if (query) {
      const safeQuery = escapeRegex(query);
      const digitsOnly = query.replace(/\D/g, '');
      const orClauses: Record<string, unknown>[] = [{ fullName: { $regex: safeQuery, $options: 'i' } }];
      if (digitsOnly) {
        orClauses.push({ phone: { $regex: escapeRegex(digitsOnly), $options: 'i' } });
      }
      filter.$or = orClauses;
    }

    const [items, total] = await Promise.all([
      CustomerModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      CustomerModel.countDocuments(filter),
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
    const message = err instanceof Error ? err.message : 'Failed to retrieve customers';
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
  // Protect customer creation — requires OWNER or SUPERVISOR role
  const auth = await requireAuth(['OWNER', 'SUPERVISOR']);
  if ('errorResponse' in auth) {
    return auth.errorResponse;
  }

  try {
    const body = await request.json();
    const { fullName, phone, email, address, city, notes } = body;

    if (!fullName || !fullName.trim()) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'VALIDATION_FAILED', message: 'Customer full name is required' },
        },
        { status: 400 },
      );
    }

    const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length < 10) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'VALIDATION_FAILED', message: 'Valid 10-digit phone number is required' },
        },
        { status: 400 },
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json({
        success: true,
        data: {
          id: `cust-demo-${Date.now()}`,
          fullName: fullName.trim(),
          phone: cleanPhone,
          city: city || 'Prayagraj',
          isPersisted: false,
          note: 'MongoDB is pending configuration. Customer registered in demo mode.',
        },
        error: null,
      });
    }

    await connectToDatabase();

    // Check duplicate phone
    const existing = await CustomerModel.findOne({ phone: cleanPhone });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'DUPLICATE_PHONE',
            message: `A customer with phone number +91 ${cleanPhone} already exists (${existing.fullName})`,
          },
        },
        { status: 409 },
      );
    }

    const customer = await CustomerModel.create({
      fullName: fullName.trim(),
      phone: cleanPhone,
      email: email ? String(email).trim() : undefined,
      address: address ? String(address).trim() : undefined,
      city: city ? String(city).trim() : 'Prayagraj',
      notes: notes ? String(notes).trim() : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        data: customer,
        error: null,
      },
      { status: 201 },
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create customer';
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
