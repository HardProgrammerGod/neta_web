'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function TelegramAuth({ bot }: { bot: string }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const wa = (window as any).Telegram?.WebApp;
    if (wa?.initData) { // всередині Mini App: автовхід
      wa.ready(); wa.expand();
      fetch('/api/auth/telegram', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData: wa.initData }),
      }).then(async r => {
        if (r.ok) router.replace('/profile');
        else setMsg((await r.json()).error ?? 'Не вдалося увійти');
      });
      return;
    }
    const s = document.createElement('script'); // у браузері: Login Widget
    s.src = 'https://telegram.org/js/telegram-widget.js?22';
    s.async = true;
    s.setAttribute('data-telegram-login', bot);
    s.setAttribute('data-size', 'large');
    s.setAttribute('data-auth-url', `${location.origin}/api/auth/widget`);
    box.current?.appendChild(s);
  }, [bot, router]);

  return (
    <div>
      <div ref={box} />
      {msg && <p className="mt-3 text-sm font-semibold text-coral">{msg}</p>}
    </div>
  );
}
