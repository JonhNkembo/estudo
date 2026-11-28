import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';

export async function middleware(req) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return NextResponse.next();
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const path = req.nextUrl.pathname;
  const publica = path.startsWith('/login') || path.startsWith('/auth');
  if (!user && !publica) return NextResponse.redirect(new URL('/login', req.url));
  if (user && path.startsWith('/login')) return NextResponse.redirect(new URL('/chat', req.url));
  return res;
}
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|sw.js|icon-.*\\.png|manifest.webmanifest).*)'],
};
