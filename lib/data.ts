import 'server-only';
import { db } from './supabase';

// Назви колонок у topics / user_topics / questions / learning_days / user_answers
// у ТЗ не вказані, тому тут вони вгадані. Усе, що вгадано, зібране в цьому файлі.
export type Row = Record<string, any>;

export async function userExists(id: number) {
  const { data } = await db.from('users').select('id').eq('id', id).maybeSingle();
  return !!data;
}

export async function getUser(id: number): Promise<Row | null> {
  const { data } = await db.from('users').select('*').eq('id', id).maybeSingle();
  return data;
}

export const isPro = (u: Row) => !!u.is_premium && !!u.premium_until && new Date(u.premium_until) > new Date();

export function topicLabel(t: unknown): string {
  if (typeof t === 'string') return t;
  const o = (t ?? {}) as Row;
  return String(o.topic ?? o.name ?? o.title ?? o.sub_category ?? o.category ?? '');
}

export type Weak = { label: string; score: number | null };

export async function getWeakSpots(u: Row): Promise<Weak[]> {
  const { data } = await db.from('user_topic_progress')
    .select('category, sub_category, mastery_score').eq('user_id', u.id)
    .order('mastery_score', { ascending: true }).limit(5);
  if (data?.length) {
    return data.map(r => ({
      label: [r.category, r.sub_category].filter(Boolean).join(' · '),
      score: Math.max(0, Math.min(100, Math.round(r.mastery_score <= 1 ? r.mastery_score * 100 : r.mastery_score))),
    }));
  }
  const dw = Array.isArray(u.diagnostic_weak_topics) ? u.diagnostic_weak_topics : [];
  return dw.map((t: unknown) => ({ label: topicLabel(t), score: null })).filter((w: Weak) => w.label).slice(0, 5);
}

const kyivDay = (offset: number) =>
  new Date(Date.now() - offset * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Kyiv' });

// 14 днів від найстарішого до сьогодні: true, якщо була активність.
export async function getActiveDays(id: number) {
  const { data } = await db.from('learning_days').select('*').eq('user_id', id).limit(60);
  const set = new Set((data ?? []).map(r => String(r.day ?? r.date ?? r.learning_date ?? '').slice(0, 10)));
  return Array.from({ length: 14 }, (_, i) => { const d = kyivDay(13 - i); return { d, on: set.has(d) }; });
}

export async function getTopics(id: number) {
  const [{ data: topics }, { data: mine }] = await Promise.all([
    db.from('topics').select('*').order('id', { ascending: true }),
    db.from('user_topics').select('*').eq('user_id', id),
  ]);
  const byTopic = new Map((mine ?? []).map(r => [String(r.topic_id), r]));
  return (topics ?? []).map(t => {
    const m = byTopic.get(String(t.id));
    const done = m && (m.status === 'completed' || m.status === 'done' || m.completed === true);
    return { id: t.id, title: String(t.title ?? t.name ?? `Тема ${t.id}`), state: done ? 'done' : m ? 'progress' : 'new' };
  });
}

export async function getTopic(topicId: string): Promise<Row | null> {
  const { data } = await db.from('topics').select('*').eq('id', topicId).maybeSingle();
  return data;
}

export function normalizeQuestion(r: Row) {
  const raw = r.options ?? r.answers ?? r.choices ?? [];
  const options = (Array.isArray(raw) ? raw : Object.values(raw)).map(String);
  return { id: r.id as number | string, text: String(r.question ?? r.text ?? ''), options };
}

export function correctIndex(r: Row, options: string[]): number {
  const c = r.correct_answer ?? r.correct_option ?? r.correct;
  return typeof c === 'number' ? c : options.indexOf(String(c));
}

// До клієнта правильна відповідь не потрапляє: її перевіряє сервер.
export async function getLessonQuestions(topicId: string) {
  const { data } = await db.from('questions').select('*').eq('topic_id', topicId).limit(5);
  return (data ?? []).map(normalizeQuestion);
}
