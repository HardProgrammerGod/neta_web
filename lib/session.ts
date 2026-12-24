import 'server-only';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';

const NAME = 'neta_session';
const key = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET має містити щонайменше 32 символи');
  return new TextEncoder().encode(s);
};

export async function attachSession(res: NextResponse, id: number) {
  const jwt = await new SignJWT({}).setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(id)).setExpirationTime('30d').sign(key());
  res.cookies.set(NAME, jwt, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30,
  });
}

export async function getSessionUserId(): Promise<number | null> {
  const v = (await cookies()).get(NAME)?.value;
  if (!v) return null;
  try {
    const { payload } = await jwtVerify(v, key(), { algorithms: ['HS256'] });
    const id = Number(payload.sub);
    return Number.isSafeInteger(id) ? id : null;
  } catch { return null; }
}
