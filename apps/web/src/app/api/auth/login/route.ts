import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, isMongoConfigured } from '@/lib/db/mongodb';
import { UserModel } from '@/lib/db/models/user.model';
import { verifyPassword } from '@/lib/auth/password';
import { signSessionToken } from '@/lib/auth/token';
import { SESSION_COOKIE_NAME } from '@/lib/auth/session';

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
    const { email, password } = body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'INVALID_INPUT', message: 'Email and password are required' },
        },
        { status: 400 },
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'DB_PENDING',
            message:
              'MongoDB backend is not yet configured (MONGODB_URI missing). Running in demo mode on client.',
          },
        },
        { status: 503 },
      );
    }

    await connectToDatabase();

    const user = await UserModel.findOne({
      email: email.trim().toLowerCase(),
      isActive: true,
    }).select('+passwordHash');

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
        },
        { status: 401 },
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
        },
        { status: 401 },
      );
    }

    // Generate secure session token
    const token = signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

    const response = NextResponse.json({
      success: true,
      data: {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
        fullName: user.fullName,
      },
      error: null,
    });

    // Set secure HttpOnly cookie
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Login failed';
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
