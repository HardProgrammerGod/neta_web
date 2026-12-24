import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSessionUserId } from '@/lib/session';
import { getUser, getWeakSpots, getActiveDays, isPro } from '@/lib/data';
import { ctaHref } from '@/lib/cta';

export default async function Profile() {
  const id = await getSessionUserId();
  if (!id) redirect('/');
  const user = await getUser(id);
  if (!user) redirect('/');
  const [weak, days] = await Promise.all([getWeakSpots(user), getActiveDays(id)]);

  const asked = user.total_questions_answered ?? 0;
  const accuracy = asked > 0 ? Math.round((user.total_correct_answers ?? 0) / asked * 100) : null;
  const range = user.diagnostic_score_min != null && user.diagnostic_score_max != null
    ? `${user.diagnostic_score_min}–${user.diagnostic_score_max}` : null;
  const pro = isPro(user);

  const cards = [
    { icon: '🔥', label: 'Ударний режим', value: `${user.streak ?? 0}`, sub: 'днів поспіль' },
    { icon: '⚡️', label: 'XP / Прогноз НМТ', value: `${user.xp ?? 0} XP`, sub: range ? `прогноз ${range}` : 'пройди діагностику' },
    { icon: '🎯', label: 'Точність', value: accuracy === null ? '—' : `${accuracy}%`, sub: `${asked} відповідей` },
    { icon: '✅', label: 'Вирішено завдань', value: `${user.total_tasks_solved ?? 0}`, sub: 'усього' },
  ];

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">{user.first_name ?? user.username ?? 'Учень'}</h1>
          <p className="text-sm text-navy/60">Рівень {user.level ?? 1}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${pro ? 'bg-coral text-navy' : 'bg-navy/10'}`}>{pro ? 'PRO' : 'Учень'}</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {cards.map(c => (
          <div key={c.label} className="rounded-2xl border border-navy/10 bg-white p-4">
            <p className="text-xs font-bold text-navy/50">{c.icon} {c.label}</p>
            <p className="mt-1 text-2xl font-extrabold">{c.value}</p>
            <p className="text-xs text-navy/60">{c.sub}</p>
          </div>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Твої слабкі місця</h2>
        {weak.length === 0 ? <p className="text-sm text-navy/60">Поки що даних немає. Пройди діагностику в боті.</p> : (
          <div className="grid gap-3">
            {weak.map(w => (
              <div key={w.label} className="rounded-2xl border border-navy/10 bg-white p-4">
                <div className="flex justify-between text-sm font-bold"><span>{w.label}</span>{w.score !== null && <span>{w.score}%</span>}</div>
                {w.score !== null && <div className="mt-2 h-2 overflow-hidden rounded-full bg-navy/10"><div className="h-full rounded-full bg-coral" style={{ width: `${w.score}%` }} /></div>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Активність за 14 днів</h2>
        <div className="flex gap-1.5">
          {days.map(d => <div key={d.d} title={d.d} className={`h-8 flex-1 rounded-md ${d.on ? 'bg-brand' : 'bg-navy/10'}`} />)}
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/course" className="rounded-xl border border-brand px-5 py-3 text-center font-bold text-brand">До курсу</Link>
        <a href={ctaHref(user)} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-brand px-5 py-3 text-center font-bold text-white">Відкрити повний розбір і курс</a>
      </div>
    </div>
  );
}
