'use server';
import { getSessionUserId } from '@/lib/session';
import { db } from '@/lib/supabase';
import { normalizeQuestion, correctIndex } from '@/lib/data';

export async function submitAnswer(questionId: string | number, chosen: number) {
  const uid = await getSessionUserId();
  if (!uid) throw new Error('Потрібен вхід');
  const { data: q } = await db.from('questions').select('*').eq('id', questionId).maybeSingle();
  if (!q) throw new Error('Питання не знайдено');
  const correct = correctIndex(q, normalizeQuestion(q).options);
  const ok = chosen === correct;

  const saved = await db.from('user_answers').insert({ user_id: uid, question_id: q.id, is_correct: ok });
  if (saved.error) console.error('user_answers:', saved.error.message);

  const { data: u } = await db.from('users').select('total_questions_answered,total_correct_answers').eq('id', uid).maybeSingle();
  if (u) {
    await db.from('users').update({
      total_questions_answered: (u.total_questions_answered ?? 0) + 1,
      total_correct_answers: (u.total_correct_answers ?? 0) + (ok ? 1 : 0),
    }).eq('id', uid);
  }
  return { ok, correct, explanation: (q.explanation as string | null) ?? null };
}
