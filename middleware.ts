import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const sessionId = request.cookies.get('session_id')?.value;
  const { pathname } = request.nextUrl;

  // Route yang memerlukan authentication
  const protectedRoutes = ['/dashboard', '/admin', '/appointments'];
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  // Jika route dilindungi dan tidak ada session, redirect ke login
  if (isProtectedRoute && !sessionId) {
    const url = new URL('/login', request.url);
    url.searchParams.set('from', pathname);
    return NextResponse.redirect(url);
  }

  // Jika sudah login dan mengakses halaman login, redirect ke dashboard
  if (pathname === '/login' && sessionId) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};