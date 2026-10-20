import { cookies } from 'next/headers';
import { verifySessionToken, SessionPayload } from './token';
import { UserRole } from '@/lib/db/models/user.model';
import { NextResponse } from 'next/server';

export const SESSION_COOKIE_NAME = 'srm_session';

/**
 * Retrieve verified session payload from the request's HttpOnly cookie.
 */
export async function getServerSession(): Promise<SessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  return verifySessionToken(token);
}

/**
 * Server-side guard to verify that the request has an active session with permitted roles.
 * Client-provided roles are NEVER trusted.
 */
export async function requireAuth(
  allowedRoles?: UserRole[],
): Promise<{ session: SessionPayload } | { errorResponse: NextResponse }> {
  const session = await getServerSession();

  if (!session) {
    return {
      errorResponse: NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required. Please sign in to the dashboard.',
          },
        },
        { status: 401 },
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      errorResponse: NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'FORBIDDEN',
            message: `Access denied. Requires one of: ${allowedRoles.join(', ')}`,
          },
        },
        { status: 403 },
      ),
    };
  }

  return { session };
}
