import { topicLabel, type Row } from './data';

// Режим воронки: NEXT_PUBLIC_CTA_MODE=manager відкриває чат із менеджером.
export function ctaHref(u: Row): string {
  const bot = process.env.NEXT_PUBLIC_BOT_USERNAME ?? '';
  if (process.env.NEXT_PUBLIC_CTA_MODE !== 'manager') return `https://t.me/${bot}`;
  const weak = Array.isArray(u.diagnostic_weak_topics) ? topicLabel(u.diagnostic_weak_topics[0]) : '';
  const range = u.diagnostic_score_min != null && u.diagnostic_score_max != null
    ? ` Мій прогноз НМТ: ${u.diagnostic_score_min}–${u.diagnostic_score_max}.` : '';
  const text = `Привіт! Хочу відкрити повний розбір і курс.${range}${weak ? ` Найслабша тема: ${weak}.` : ''}`;
  return `https://t.me/${process.env.NEXT_PUBLIC_MANAGER_USERNAME}?text=${encodeURIComponent(text)}`;
}
