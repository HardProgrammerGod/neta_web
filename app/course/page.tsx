import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSessionUserId } from '@/lib/session';
import { getTopics } from '@/lib/data';

const badge = { done: ['Пройдено', 'bg-brand text-white'], progress: ['У процесі', 'bg-coral/20 text-coral'], new: ['Нова', 'bg-navy/10'] } as const;

export default async function Course() {
  const id = await getSessionUserId();
  if (!id) redirect('/');
  const topics = await getTopics(id);
  return (
    <div>
      <h1 className="mb-4 text-2xl font-extrabold">НМТ Англійська: курс</h1>
      {topics.length === 0 && <p className="text-sm text-navy/60">Теми ще не додані.</p>}
      <div className="grid gap-3">
        {topics.map(t => (
          <Link key={t.id} href={`/course/${t.id}`} className="flex items-center justify-between rounded-2xl border border-navy/10 bg-white p-4 font-bold">
            <span>{t.title}</span>
            <span className={`rounded-full px-3 py-1 text-xs ${badge[t.state][1]}`}>{badge[t.state][0]}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
