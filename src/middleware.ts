import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export async function middleware(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const { pathname } = req.nextUrl;

  const loginUrl = new URL('/', req.url);
  const dashboardUrl = new URL('/dashboard', req.url);

  if (pathname.startsWith('/dashboard')) {
    if (!token) {
      return NextResponse.redirect(loginUrl);
    }

    const user = await verifyToken(token);
    if (!user) {
      const response = NextResponse.redirect(loginUrl);
      response.cookies.set('token', '', { maxAge: 0, path: '/' });
      return response;
    }
  }

  if (pathname === '/') {
    if (token) {
      const user = await verifyToken(token);
      if (user) {
        return NextResponse.redirect(dashboardUrl);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/dashboard/:path*'],
};
