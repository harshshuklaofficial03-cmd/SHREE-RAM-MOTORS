import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionTokenEdge } from '@/lib/auth/edge-token';
import { canRoleAccessPath } from '@/lib/auth/permissions';

const PUBLIC_DASHBOARD_PATHS = new Set(['/dashboard/login']);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isDashboardRoute = pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  const isDashboardApi = pathname.startsWith('/api/dashboard/');

  if (!isDashboardRoute && !isDashboardApi) {
    return NextResponse.next();
  }

  if (PUBLIC_DASHBOARD_PATHS.has(pathname)) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      const session = await verifySessionTokenEdge(token);
      if (session) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
      }
    }
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionTokenEdge(token) : null;

  if (!session) {
    if (isDashboardApi) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'UNAUTHORIZED',
            message: 'Authentication required. Please sign in.',
          },
        },
        { status: 401 },
      );
    }

    const loginUrl = new URL('/dashboard/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    const response = NextResponse.redirect(loginUrl);
    if (token) {
      response.cookies.delete(SESSION_COOKIE_NAME);
    }
    return response;
  }

  if (isDashboardRoute && !canRoleAccessPath(session.role, pathname)) {
    return NextResponse.redirect(new URL('/dashboard?denied=1', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/dashboard/:path*'],
};
