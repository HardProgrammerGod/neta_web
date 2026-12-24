import { redirect } from 'next/navigation';
import { getSessionUserId } from '@/lib/session';
import TelegramAuth from '@/components/TelegramAuth';

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await getSessionUserId()) redirect('/profile');
  const { error } = await searchParams;
  const bot = process.env.NEXT_PUBLIC_BOT_USERNAME ?? '';
  return (
    <section className="py-10 text-center">
      <h1 className="text-4xl font-extrabold tracking-tight">Кожна помилка наближає тебе до 200<span className="text-coral">.</span></h1>
      <p className="mx-auto mt-3 max-w-md text-navy/70">Увійди через Telegram, щоб побачити свій прогрес, прогноз бала та слабкі місця.</p>
      {error && <p className="mt-4 text-sm font-semibold text-coral">Не вдалося увійти. Спочатку відкрий бота й пройди діагностику.</p>}
      <div className="mt-6 flex justify-center"><TelegramAuth bot={bot} /></div>
      <a className="mt-6 inline-block font-bold text-brand" href={`https://t.me/${bot}`}>Відкрити бота →</a>
    </section>
  );
}
