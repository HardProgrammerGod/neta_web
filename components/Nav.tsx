import Link from 'next/link';

const soon = 'cursor-not-allowed rounded-full bg-navy/5 px-3 py-1.5 text-navy/40';

export default function Nav() {
  return (
    <header className="sticky top-0 z-10 border-b border-navy/10 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-2 overflow-x-auto px-4 py-3 text-sm font-semibold whitespace-nowrap">
        <Link href="/profile" className="mr-2 text-lg font-extrabold">n<span className="text-coral">.</span></Link>
        <Link href="/profile" className="rounded-full bg-brand px-3 py-1.5 text-white">НМТ Англійська</Link>
        <span className={soon} aria-disabled>НМТ Математика · Незабаром</span>
        <span className={soon} aria-disabled>Німецька мова · Незабаром</span>
        <Link href="/course" className="ml-auto px-2">Курс</Link>
      </div>
    </header>
  );
}
