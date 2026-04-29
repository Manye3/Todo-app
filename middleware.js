import { NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';

function getUnexpiredToken(request) {
  const token = request.cookies.get('token')?.value;

  if (!token) {
    return null;
  }

  const [, payload] = token.split('.');

  if (!payload) {
    return null;
  }

  try {
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return !decoded.exp || decoded.exp * 1000 > Date.now() ? token : null;
  } catch {
    return null;
  }
}

async function hasValidToken(request) {
  const token = getUnexpiredToken(request);

  if (!token) {
    return false;
  }

  try {
    const response = await fetch(`${API_URL}/api/users/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.ok;
  } catch {
    return false;
  }
}

export async function middleware(request) {
  const isLoggedIn = await hasValidToken(request);
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/dashboard') && !isLoggedIn) {
    return NextResponse.redirect(new URL('/signin', request.url));
  }

  if ((pathname === '/signin' || pathname === '/signup') && isLoggedIn) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/signin', '/signup'],
};
