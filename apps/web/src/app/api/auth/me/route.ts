import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';

export async function GET() {
  const session = await getServerSession();

  if (!session) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        error: { code: 'UNAUTHORIZED', message: 'Not authenticated' },
      },
      { status: 401 },
    );
  }

  return NextResponse.json({
    success: true,
    data: {
      userId: session.userId,
      email: session.email,
      role: session.role,
      fullName: session.fullName,
    },
    error: null,
  });
}
