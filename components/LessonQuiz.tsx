'use client';
import { useState, useTransition } from 'react';
import { submitAnswer } from '@/app/actions';

type Q = { id: number | string; text: string; options: string[] };
type Result = { ok: boolean; correct: number; explanation: string | null };

export default function LessonQuiz({ questions }: { questions: Q[] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [res, setRes] = useState<Result | null>(null);
  const [score, setScore] = useState(0);
  const [pending, start] = useTransition();

  if (!questions.length) return <p className="text-sm text-navy/60">Тест до цієї теми ще готується.</p>;
  if (i >= questions.length) {
    return <div className="rounded-2xl bg-white p-5 text-center"><p className="text-3xl font-extrabold">{score} / {questions.length}</p><p className="text-sm text-navy/60">правильних відповідей</p></div>;
  }
  const q = questions[i];

  const pick = (k: number) => {
    if (res || pending) return;
    setPicked(k);
    start(async () => {
      const r = await submitAnswer(q.id, k);
      setRes(r);
      if (r.ok) setScore(s => s + 1);
    });
  };

  return (
    <div className="rounded-2xl bg-white p-5">
      <p className="text-xs font-bold text-navy/50">Питання {i + 1} з {questions.length}</p>
      <p className="my-3 text-lg font-bold">{q.text}</p>
      <div className="grid gap-2">
        {q.options.map((t, k) => {
          let cls = 'border-navy/10 bg-white';
          if (res && k === res.correct) cls = 'border-brand bg-brand/10 text-brand';
          else if (res && k === picked) cls = 'border-coral bg-coral/10 text-coral';
          return <button key={k} disabled={!!res || pending} onClick={() => pick(k)}
            className={`rounded-xl border px-4 py-3 text-left font-semibold ${cls}`}>{t}</button>;
        })}
      </div>
      {res && (
        <>
          {res.explanation && <p className="mt-4 text-sm text-navy/70">{res.explanation}</p>}
          <button className="mt-4 rounded-xl bg-brand px-5 py-3 font-bold text-white"
            onClick={() => { setI(i + 1); setPicked(null); setRes(null); }}>
            {i === questions.length - 1 ? 'Показати результат' : 'Далі'}
          </button>
        </>
      )}
    </div>
  );
}
