// middleware.ts
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db'; // YE IMPORT ADD KAR DO

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',   // TUNE /sign-up(.*) likha tha, sahi kiya
  '/u/(.*)',        // Public preview: treebio.me/u/tushar
  '/api/(.*)',      // API routes public
]);

export default clerkMiddleware(async (auth, req) => {
  const host = req.headers.get('host') || '';
  const url = new URL(req.url);
  const pathname = url.pathname;

  // 1. CUSTOM DOMAIN REDIRECT (tushar.bio → treebio.me/u/tushar)
  if (host && pathname === '/' && !host.includes('localhost')) {
    try {
      const user = await db.user.findUnique({
        where: { customDomain: host },
        select: { username: true },
      });

      if (user?.username) {
        const redirectUrl = new URL(`/u/${user.username}`, req.url);
        return NextResponse.redirect(redirectUrl);
      }
    } catch (error) {
      console.error('Custom domain lookup error:', error);
      // Fail silently — continue to normal flow
    }
  }

  // 2. AUTH LOGIC (Protected Routes)
  const { userId } = await auth();

  if (!isPublicRoute(req) && !userId) {
    const signInUrl = new URL('/sign-in', req.url);
    signInUrl.searchParams.set('redirect_url', req.url);
    return NextResponse.redirect(signInUrl);
  }

  if (userId && (req.nextUrl.pathname.startsWith('/sign-in') || req.nextUrl.pathname.startsWith('/sign-up'))) {
    return NextResponse.redirect(new URL('/my-tree', req.url));
  }

  // Sab thik → aage jaao
  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};