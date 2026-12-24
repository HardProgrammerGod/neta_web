import { NextResponse } from 'next/server';
import { verifyInitData } from '@/lib/telegram';
import { userExists } from '@/lib/data';
import { attachSession } from '@/lib/session';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const id = typeof body.initData === 'string' ? verifyInitData(body.initData) : null;
  if (!id) return NextResponse.json({ error: 'Невірні дані Telegram' }, { status: 401 });
  if (!(await userExists(id))) {
    return NextResponse.json({ error: 'Спочатку відкрий бота й пройди діагностику.' }, { status: 404 });
  }
  const res = NextResponse.json({ ok: true });
  await attachSession(res, id);
  return res;
}
