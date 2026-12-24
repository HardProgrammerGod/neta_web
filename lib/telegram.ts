import 'server-only';
import crypto from 'node:crypto';

const MAX_AGE_SEC = 86400;
const token = () => {
  const t = process.env.TELEGRAM_BOT_TOKEN;
  if (!t) throw new Error('TELEGRAM_BOT_TOKEN не задано');
  return t;
};
const safeEq = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const fresh = (d: string | null) => {
  const n = Number(d);
  return Number.isFinite(n) && Date.now() / 1000 - n < MAX_AGE_SEC;
};
const line = ([k, v]: [string, string]) => `${k}=${v}`;

// Mini App: перевірка initData. Повертає Telegram ID або null.
export function verifyInitData(initData: string): number | null {
  const p = new URLSearchParams(initData);
  const hash = p.get('hash');
  if (!hash) return null;
  p.delete('hash');
  const check = [...p.entries()].map(line).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(token()).digest();
  const calc = crypto.createHmac('sha256', secret).update(check).digest('hex');
  if (!safeEq(calc, hash) || !fresh(p.get('auth_date'))) return null;
  try {
    const u = JSON.parse(p.get('user') ?? '');
    return Number.isSafeInteger(u.id) ? u.id : null;
  } catch { return null; }
}

// Браузер: перевірка даних Telegram Login Widget.
export function verifyWidget(q: URLSearchParams): number | null {
  const hash = q.get('hash');
  if (!hash) return null;
  const check = [...q.entries()].filter(([k]) => k !== 'hash').map(line).sort().join('\n');
  const secret = crypto.createHash('sha256').update(token()).digest();
  const calc = crypto.createHmac('sha256', secret).update(check).digest('hex');
  if (!safeEq(calc, hash) || !fresh(q.get('auth_date'))) return null;
  const id = Number(q.get('id'));
  return Number.isSafeInteger(id) ? id : null;
}
