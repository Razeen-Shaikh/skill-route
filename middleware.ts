import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

import { NextRequest } from 'next/server';

const AUTH_REQUIRED_PREFIXES = [
    '/dashboard',
    '/roadmaps',
    '/settings',
    '/badges',
    '/tutorials',
    '/quizzes',
];

export async function middleware(req: NextRequest) {
    const token = await getToken({
        req,
        secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
    });
    const { pathname } = req.nextUrl;
    const isAdminRoute = pathname.startsWith('/admin');
    const isAuthRequired = AUTH_REQUIRED_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

    if (isAdminRoute && token?.role !== 'ADMIN') {
        if (!token) {
            const loginUrl = new URL('/auth/login', req.url);
            loginUrl.searchParams.set('callbackUrl', pathname);
            return NextResponse.redirect(loginUrl);
        }

        return NextResponse.redirect(new URL('/dashboard', req.url));
    }

    if (isAuthRequired && !token) {
        const loginUrl = new URL('/auth/login', req.url);
        loginUrl.searchParams.set('callbackUrl', pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/admin',
        '/admin/:path*',
        '/dashboard',
        '/dashboard/:path*',
        '/roadmaps',
        '/roadmaps/:path*',
        '/settings',
        '/settings/:path*',
        '/badges',
        '/badges/:path*',
        '/tutorials',
        '/tutorials/:path*',
        '/quizzes',
        '/quizzes/:path*',
    ],
};
