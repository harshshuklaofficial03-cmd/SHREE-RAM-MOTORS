import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionTokenEdge } from '@/lib/auth/edge-token';
import { canRoleAccessPath } from '@/lib/auth/permissions';

const PUBLIC_DASHBOARD_PATHS = new Set(['/dashboard/login']);
const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

function extractHostname(hostHeader: string | null): string {
  if (!hostHeader) return '';
  const first = hostHeader.split(',')[0]?.trim().toLowerCase() || '';
  if (first.startsWith('[')) {
    const end = first.indexOf(']');
    return end >= 0 ? first.slice(0, end + 1) : first;
  }
  return first.split(':')[0] || '';
}

function isExternalTunnelRequest(request: NextRequest): boolean {
  if (
    request.headers.has('cf-ray') ||
    request.headers.has('cf-connecting-ip') ||
    request.headers.has('cf-visitor')
  ) {
    return true;
  }

  const host = extractHostname(request.headers.get('host'));
  const forwardedHost = extractHostname(request.headers.get('x-forwarded-host'));

  if (host.endsWith('.trycloudflare.com') || forwardedHost.endsWith('.trycloudflare.com')) {
    return true;
  }
  if (forwardedHost && !LOCAL_HOSTNAMES.has(forwardedHost)) {
    return true;
  }
  if (host && !LOCAL_HOSTNAMES.has(host)) {
    return true;
  }
  return false;
}

function isBlockedOnPreviewTunnel(pathname: string, method: string): boolean {
  if (
    pathname === '/login' ||
    pathname.startsWith('/login/') ||
    pathname === '/dashboard' ||
    pathname.startsWith('/dashboard/')
  ) {
    return true;
  }

  if (pathname.startsWith('/api/')) {
    if (pathname === '/api/bookings' && method.toUpperCase() === 'POST') {
      return false;
    }
    if (pathname === '/api/track' && method.toUpperCase() === 'POST') {
      return false;
    }
    return true;
  }

  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    isExternalTunnelRequest(request) &&
    isBlockedOnPreviewTunnel(pathname, request.method)
  ) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        {
          success: false,
          data: null,
          error: {
            code: 'PREVIEW_TUNNEL_RESTRICTED',
            message: 'Access to internal and diagnostic APIs is disabled on preview links.',
          },
        },
        {
          status: 403,
          headers: { 'Cache-Control': 'no-store' },
        },
      );
    }

    return new NextResponse(
      'Access to internal workshop dashboards and staff login is restricted on preview links.',
      {
        status: 403,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      },
    );
  }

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
  matcher: ['/dashboard', '/dashboard/:path*', '/login', '/login/:path*', '/api/:path*'],
};
