import { NextResponse } from 'next/server';
import { verifyWidget } from '@/lib/telegram';
import { userExists } from '@/lib/data';
import { attachSession } from '@/lib/session';

export async function GET(req: Request) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? req.url;
  const id = verifyWidget(new URL(req.url).searchParams);
  if (!id || !(await userExists(id))) return NextResponse.redirect(new URL('/?error=1', base));
  const res = NextResponse.redirect(new URL('/profile', base));
  await attachSession(res, id);
  return res;
}
