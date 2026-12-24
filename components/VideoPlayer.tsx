// Абстракція плеєра: пізніше тут можна замінити <video> на Bunny Stream
// (iframe або HLS), не чіпаючи сторінку уроку.
export default function VideoPlayer({ src, poster }: { src?: string | null; poster?: string | null }) {
  if (!src) {
    return <div className="flex aspect-video items-center justify-center rounded-2xl bg-navy text-sm text-white/70">Відео незабаром</div>;
  }
  return <video className="aspect-video w-full rounded-2xl bg-navy" src={src} poster={poster ?? undefined} controls playsInline />;
}
