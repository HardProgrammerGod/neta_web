import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { getSessionUserId } from '@/lib/session';
import { getTopic, getLessonQuestions } from '@/lib/data';
import VideoPlayer from '@/components/VideoPlayer';
import LessonQuiz from '@/components/LessonQuiz';

export default async function Lesson({ params }: { params: Promise<{ topicId: string }> }) {
  if (!(await getSessionUserId())) redirect('/');
  const { topicId } = await params;
  const topic = await getTopic(topicId);
  if (!topic) notFound();
  const questions = await getLessonQuestions(topicId);
  return (
    <div className="grid gap-5">
      <Link href="/course" className="text-sm font-bold text-brand">← Усі теми</Link>
      <h1 className="text-2xl font-extrabold">{topic.title ?? topic.name}</h1>
      <VideoPlayer src={topic.video_url ?? topic.video} poster={topic.poster_url} />
      {topic.description && <p className="text-navy/70">{topic.description}</p>}
      <LessonQuiz questions={questions} />
    </div>
  );
}
