'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';

const TOTAL = 28;

export default function EbookPage() {
  const [mobile, setMobile] = useState<boolean | null>(null);
  const [[page, dir], setPage] = useState<[number, number]>([1, 1]);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const go = (step: number) =>
    setPage(([p]) => [Math.min(TOTAL, Math.max(1, p + step)), step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const format = mobile ? 'vertical' : 'horizontal';
  const src = (n: number) => `/ebook/${format}/${String(n).padStart(2, '0')}.webp`;
  const pdf = `/ebook/ebook-el-poder-de-crear-${format}.pdf`;

  // precargar las páginas vecinas para que el cambio no parpadee
  useEffect(() => {
    if (mobile === null) return;
    [page - 1, page + 1].forEach((n) => {
      if (n >= 1 && n <= TOTAL) new window.Image().src = src(n);
    });
  }, [page, mobile]);

  const variants = mobile
    ? {
        enter: (d: number) => ({ x: d > 0 ? '100%' : '-100%' }),
        center: { x: 0 },
        exit: (d: number) => ({ x: d > 0 ? '-100%' : '100%' }),
      }
    : {
        enter: (d: number) => ({ rotateY: d > 0 ? 90 : -90, opacity: 0 }),
        center: { rotateY: 0, opacity: 1 },
        exit: (d: number) => ({ rotateY: d > 0 ? -90 : 90, opacity: 0 }),
      };

  const arrow =
    'h-12 w-12 shrink-0 rounded-full bg-white text-[#111298] shadow-lg flex items-center justify-center disabled:opacity-30';

  return (
    <div className="min-h-screen bg-[#EEF0FA] px-3 py-5 md:py-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <Link href="/nosotros" className="text-sm font-semibold text-[#111298]">
            ← Volver
          </Link>
          <a
            href={pdf}
            download
            className="inline-flex items-center gap-2 rounded-lg bg-[#FE6E02] px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Download className="h-4 w-4" />
            Descargar PDF
          </a>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button onClick={() => go(-1)} disabled={page === 1} aria-label="Página anterior" className={`hidden md:flex ${arrow}`}>
            <ChevronLeft />
          </button>

          <div
            className={`relative w-full overflow-hidden rounded-xl bg-white shadow-2xl ${mobile ? 'aspect-[3/4]' : 'aspect-[4/3]'}`}
            style={{ perspective: 1800, maxWidth: mobile ? 520 : 'min(860px, calc((100vh - 220px) * 4 / 3))' }}
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              touchX.current = null;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            }}
          >
            {mobile !== null && (
              <AnimatePresence initial={false} custom={dir}>
                <motion.img
                  key={`${format}-${page}`}
                  src={src(page)}
                  alt={`Página ${page} de ${TOTAL} del portafolio de capacitaciones`}
                  className="absolute inset-0 h-full w-full object-contain"
                  style={{ transformOrigin: 'left center', backfaceVisibility: 'hidden' }}
                  custom={dir}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: mobile ? 0.3 : 0.55, ease: 'easeInOut' }}
                  draggable={false}
                />
              </AnimatePresence>
            )}
          </div>

          <button onClick={() => go(1)} disabled={page === TOTAL} aria-label="Página siguiente" className={`hidden md:flex ${arrow}`}>
            <ChevronRight />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-6">
          <button onClick={() => go(-1)} disabled={page === 1} aria-label="Página anterior" className={`md:hidden ${arrow}`}>
            <ChevronLeft />
          </button>
          <span className="text-sm font-semibold text-[#111298] tabular-nums">
            {page} / {TOTAL}
          </span>
          <button onClick={() => go(1)} disabled={page === TOTAL} aria-label="Página siguiente" className={`md:hidden ${arrow}`}>
            <ChevronRight />
          </button>
        </div>
        <div className="mx-auto mt-3 h-1 max-w-md overflow-hidden rounded-full bg-white">
          <div className="h-full bg-[#FE6E02] transition-all" style={{ width: `${(page / TOTAL) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
