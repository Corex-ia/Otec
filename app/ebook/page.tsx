'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';

/* ─── Datos del folleto ─────────────────────────────────── */

const casos = [
  { titulo: 'Educación Ambiental', entidad: 'Subsecretaría FF.AA. / Estado Verde', participantes: 60, horas: 4 },
  { titulo: 'Eficiencia Energética', entidad: 'Senado de Chile', participantes: 26, horas: 12 },
  { titulo: 'Elaboración Agroprocesados', entidad: 'Municipalidad de Santa Bárbara', participantes: 15, horas: 16 },
  { titulo: 'Gestión y Marketing', entidad: 'Municipalidad de Nacimiento', participantes: 16, horas: 16 },
  { titulo: 'Bienestar Socioemocional', entidad: 'DAEM Santa Bárbara', participantes: 40, horas: 8 },
  { titulo: 'Primeros Auxilios y RCP', entidad: 'Municipalidad Los Ángeles', participantes: 8, horas: 6 },
  { titulo: 'Gestión Ambiental', entidad: 'Serv. Local Puerto Cordillera', participantes: 20, horas: 8 },
  { titulo: 'Mosaico y Muralismo', entidad: 'Municipalidad de Nacimiento', participantes: 16, horas: 8 },
  { titulo: 'Manejo del Duelo', entidad: 'Municipalidad de Yungay', participantes: 9, horas: 8 },
];

const slides = [
  {
    id: 'portada',
    label: 'Contacto',
    bgColor: '#111298',
    textColor: '#fff',
  },
  {
    id: 'mision',
    label: 'Misión y Visión',
    bgColor: '#fff',
    textColor: '#0D1A4A',
  },
  {
    id: 'casos',
    label: 'Casos de Éxito',
    bgColor: '#F8F7FF',
    textColor: '#0D1A4A',
  },
  {
    id: 'cta',
    label: '¿Por qué nosotros?',
    bgColor: '#fff',
    textColor: '#0D1A4A',
  },
];

/* ─── Contenido por página ──────────────────────────────── */

function PagePortada() {
  return (
    <div className="flex flex-col h-full justify-between p-8 text-white">
      <div className="flex flex-col items-center gap-3 mt-6">
        <div className="bg-white rounded-2xl p-4 shadow-lg">
          <Image src="/logo-otec.png" alt="OTEC El Poder de Crear" width={180} height={60} className="w-40 object-contain" />
        </div>
        <div className="w-12 h-1 rounded-full mt-2" style={{ background: '#FE6E02' }} />
        <h1 className="text-2xl font-bold text-center leading-tight mt-2">
          Experiencias que<br />transforman
        </h1>
        <p className="text-sm text-center opacity-80">
          Más que capacitación, transformamos
        </p>
      </div>
      <div className="space-y-3 mt-6">
        <div className="rounded-xl p-4 bg-white/10 backdrop-blur border border-white/20">
          <p className="text-xs font-bold uppercase tracking-wide mb-2 opacity-70">Contáctanos</p>
          <div className="space-y-1 text-sm">
            <p>📱 WhatsApp: +56 9 3380 1355</p>
            <p>✉️ contacto@elpoderdecrear.cl</p>
            <p>📸 @otecelpoderdecrear</p>
            <p className="opacity-80 text-xs">Rengo 351, Edif. Asturias, Piso 9, Of. 901 — Los Ángeles</p>
          </div>
        </div>
        <div className="rounded-xl p-3 bg-white/10 border border-white/20">
          <p className="text-xs font-bold uppercase tracking-wide opacity-70 mb-1" style={{ color: '#FE6E02' }}>Yáñez y Asociados</p>
          <p className="text-xs opacity-80">Asesoría Contable · +56 9 9295 0444</p>
        </div>
      </div>
    </div>
  );
}

function PageMision() {
  return (
    <div className="flex flex-col h-full p-8 gap-5">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#FE6E02' }}>Nuestra</span>
        <h2 className="text-2xl font-bold" style={{ color: '#111298' }}>Misión</h2>
        <p className="text-sm mt-2 leading-relaxed" style={{ color: '#3D4870' }}>
          Somos un Organismo Técnico de Capacitación (OTEC) comprometido con el desarrollo del capital humano en Chile. Diseñamos y ejecutamos programas formativos de alta calidad, orientados a fortalecer las competencias laborales y personales de trabajadores, profesionales y organizaciones.
        </p>
      </div>
      <div>
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#FE6E02' }}>Nuestra</span>
        <h2 className="text-2xl font-bold" style={{ color: '#111298' }}>Visión</h2>
        <p className="text-sm mt-2 leading-relaxed" style={{ color: '#3D4870' }}>
          Ser reconocidos a nivel nacional como referente en capacitación y formación continua, distinguiéndonos por la excelencia académica, la innovación pedagógica y el impacto real en el desarrollo de las personas.
        </p>
      </div>
      <div className="mt-auto">
        <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: '#7A8AB0' }}>Modalidades</p>
        <div className="grid grid-cols-3 gap-2">
          {[{ icon: '🏫', label: 'Presencial' }, { icon: '💻', label: 'Online' }, { icon: '🔀', label: 'Híbrido' }].map(m => (
            <div key={m.label} className="flex flex-col items-center gap-1 p-3 rounded-xl text-center" style={{ background: '#EBF0FF', border: '1px solid #C8D3EE' }}>
              <span className="text-2xl">{m.icon}</span>
              <span className="text-xs font-semibold" style={{ color: '#111298' }}>{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PageCasos() {
  return (
    <div className="flex flex-col h-full p-8">
      <div className="mb-4">
        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#FE6E02' }}>Casos de</span>
        <h2 className="text-2xl font-bold" style={{ color: '#111298' }}>Éxito</h2>
        <p className="text-xs mt-1" style={{ color: '#7A8AB0' }}>Instituciones que confían en nosotros</p>
      </div>
      <div className="flex flex-col gap-2 overflow-auto flex-1 pr-1">
        {casos.map((c, i) => (
          <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl" style={{ background: i % 2 === 0 ? '#EBF0FF' : '#FFF4EE', border: `1px solid ${i % 2 === 0 ? '#C8D3EE' : '#FFD5B0'}` }}>
            <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: i % 2 === 0 ? '#111298' : '#FE6E02' }}>
              {c.participantes}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold truncate" style={{ color: '#0D1A4A' }}>{c.titulo}</p>
              <p className="text-xs truncate" style={{ color: '#7A8AB0' }}>{c.entidad}</p>
            </div>
            <div className="flex-shrink-0">
              <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: '#111298', color: '#fff' }}>{c.horas}h</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PageCTA() {
  return (
    <div className="flex flex-col h-full p-8 items-center justify-center text-center gap-5">
      <div className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg" style={{ background: '#111298' }}>
        <span className="text-4xl">🎓</span>
      </div>
      <div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#111298' }}>
          Nos adaptamos a<br />tus necesidades
        </h2>
        <p className="text-sm leading-relaxed" style={{ color: '#7A8AB0' }}>
          Diseñamos cada programa formativo a la medida de tu organización, con metodologías innovadoras y docentes certificados.
        </p>
      </div>
      <div className="space-y-2 w-full">
        <div className="p-3 rounded-xl text-sm font-medium text-white" style={{ background: '#111298' }}>
          ✅ Certificado NCh 2728:2015
        </div>
        <div className="p-3 rounded-xl text-sm font-medium text-white" style={{ background: '#FE6E02' }}>
          ✅ Acreditado SENCE
        </div>
        <div className="p-3 rounded-xl text-sm font-medium" style={{ background: '#EBF0FF', color: '#111298', border: '1px solid #C8D3EE' }}>
          📞 +56 9 5522 2430
        </div>
      </div>
      <Link href="/contacto" className="inline-block px-6 py-3 rounded-xl font-semibold text-sm text-white shadow-lg" style={{ background: '#111298' }}>
        Solicitar información
      </Link>
    </div>
  );
}

const pageContents = [<PagePortada key="p" />, <PageMision key="m" />, <PageCasos key="c" />, <PageCTA key="ct" />];

/* ─── Botón de descarga ─────────────────────────────────── */
function DownloadButton({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <a
      href="/folleto-otec.pdf"
      download="Folleto-OTEC-El-Poder-de-Crear.pdf"
      className="flex items-center gap-2 font-semibold rounded-xl transition-all hover:opacity-90 active:scale-95"
      style={{
        background: '#FE6E02',
        color: '#fff',
        padding: size === 'sm' ? '8px 16px' : '12px 24px',
        fontSize: size === 'sm' ? '13px' : '14px',
        boxShadow: '0 4px 16px rgba(255,140,66,0.35)',
      }}
    >
      <span>⬇</span>
      <span>Descargar folleto PDF</span>
    </a>
  );
}

/* ─── VERSIÓN DESKTOP (flip book 3D) ───────────────────── */
function EbookDesktop() {
  const [current, setCurrent] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');

  const goTo = (idx: number, dir: 'next' | 'prev') => {
    if (flipping || idx < 0 || idx >= slides.length) return;
    setDirection(dir);
    setFlipping(true);
    setTimeout(() => { setCurrent(idx); setFlipping(false); }, 500);
  };

  return (
    <div className="hidden md:flex min-h-screen flex-col items-center justify-center py-16 px-8"
      style={{ background: 'linear-gradient(135deg, #EBF0FF 0%, #F8F7FF 60%, #FFF4EE 100%)' }}>

      {/* Header */}
      <div className="text-center mb-10">
        <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#FE6E02' }}>Folleto Digital Interactivo</p>
        <h1 className="text-4xl font-bold mb-1" style={{ color: '#111298' }}>OTEC El Poder de Crear</h1>
        <p className="text-sm" style={{ color: '#7A8AB0' }}>Haz clic en las páginas para navegar</p>
      </div>

      {/* Book */}
      <div className="flex gap-10 items-center">
        {/* Prev button */}
        <button onClick={() => goTo(current - 1, 'prev')} disabled={current === 0 || flipping}
          className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl transition-all hover:scale-110 disabled:opacity-20 shadow-lg"
          style={{ background: '#fff', color: '#111298', border: '1.5px solid #C8D3EE' }}>
          ‹
        </button>

        {/* Book container */}
        <div style={{ perspective: '2000px' }}>
          <div className="relative" style={{ width: '440px' }}>
            {/* Stack depth effect */}
            <div className="absolute inset-0 rounded-2xl" style={{ background: '#d8e0ff', transform: 'translate(8px, 8px)', zIndex: 0 }} />
            <div className="absolute inset-0 rounded-2xl" style={{ background: '#e8eeff', transform: 'translate(5px, 5px)', zIndex: 1 }} />
            <div className="absolute inset-0 rounded-2xl" style={{ background: '#f0f4ff', transform: 'translate(2px, 2px)', zIndex: 2 }} />

            {/* Spine */}
            <div className="absolute top-2 bottom-2 left-0 w-5 rounded-l-xl shadow-inner"
              style={{ background: 'linear-gradient(to right, #060880, #111298, #1a1db0)', transform: 'translateX(-10px)', zIndex: 3 }} />

            {/* Main page — flip animation */}
            <div
              className="relative rounded-2xl overflow-hidden"
              style={{
                height: '640px',
                width: '440px',
                background: slides[current].bgColor,
                boxShadow: '0 32px 80px rgba(16,17,152,0.22), 0 8px 32px rgba(0,0,0,0.14)',
                zIndex: 4,
                transform: flipping
                  ? direction === 'next'
                    ? 'rotateY(-90deg) scale(0.92)'
                    : 'rotateY(90deg) scale(0.92)'
                  : 'rotateY(0deg) scale(1)',
                transition: flipping
                  ? 'transform 0.25s cubic-bezier(0.6,0,1,1)'
                  : 'transform 0.25s cubic-bezier(0,0,0.4,1)',
                transformOrigin: direction === 'next' ? 'left center' : 'right center',
              }}
            >
              {/* Dot indicators */}
              <div className="absolute top-4 right-5 flex gap-1.5 z-10">
                {slides.map((_, i) => (
                  <button key={i} onClick={() => goTo(i, i > current ? 'next' : 'prev')}
                    className="w-2 h-2 rounded-full transition-all"
                    style={{ background: i === current ? (slides[current].bgColor === '#111298' ? '#fff' : '#111298') : '#C8D3EE' }} />
                ))}
              </div>

              {/* Page number */}
              <div className="absolute bottom-4 left-5 text-xs opacity-40" style={{ color: slides[current].textColor }}>
                {current + 1} / {slides.length}
              </div>

              {pageContents[current]}
            </div>
          </div>
        </div>

        {/* Next button */}
        <button onClick={() => goTo(current + 1, 'next')} disabled={current === slides.length - 1 || flipping}
          className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl transition-all hover:scale-110 disabled:opacity-20 shadow-lg"
          style={{ background: '#111298', color: '#fff' }}>
          ›
        </button>
      </div>

      {/* Page labels nav */}
      <div className="flex gap-2 mt-8 flex-wrap justify-center">
        {slides.map((s, i) => (
          <button key={i} onClick={() => goTo(i, i > current ? 'next' : 'prev')}
            className="text-xs px-4 py-2 rounded-full font-semibold transition-all"
            style={{
              background: i === current ? '#111298' : '#fff',
              color: i === current ? '#fff' : '#7A8AB0',
              border: '1.5px solid #C8D3EE',
              boxShadow: i === current ? '0 4px 16px rgba(16,17,152,0.2)' : 'none',
            }}>
            {s.label}
          </button>
        ))}
      </div>

      {/* Download */}
      <div className="mt-8">
        <DownloadButton />
      </div>
    </div>
  );
}

/* ─── VERSIÓN MOBILE (swipe de tarjetas) ───────────────── */
function EbookMobile() {
  const [current, setCurrent] = useState(0);
  const startX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (startX.current === null) return;
    const diff = startX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0 && current < slides.length - 1) setCurrent(c => c + 1);
      if (diff < 0 && current > 0) setCurrent(c => c - 1);
    }
    startX.current = null;
  };

  return (
    <div className="flex md:hidden min-h-screen flex-col" style={{ background: '#F8F7FF' }}>
      {/* Header sticky */}
      <div className="sticky top-0 z-10 px-5 py-4 flex items-center justify-between"
        style={{ background: '#fff', borderBottom: '1px solid #E8EAFF' }}>
        <Image src="/logo-otec.png" alt="OTEC" width={120} height={40} className="h-8 w-auto object-contain" />
        <DownloadButton size="sm" />
      </div>

      {/* Progress bar */}
      <div className="flex gap-1 px-5 py-3">
        {slides.map((_, i) => (
          <div key={i} className="flex-1 h-1 rounded-full transition-all"
            style={{ background: i <= current ? '#111298' : '#E8EAFF' }} />
        ))}
      </div>

      {/* Slide label */}
      <div className="px-5 pb-2">
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#FE6E02' }}>
          {current + 1} / {slides.length}
        </p>
        <p className="text-sm font-semibold" style={{ color: '#111298' }}>{slides[current].label}</p>
      </div>

      {/* Card swipeable */}
      <div
        className="flex-1 mx-4 mb-4 rounded-2xl overflow-hidden shadow-xl"
        style={{ background: slides[current].bgColor, minHeight: '460px' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {pageContents[current]}
      </div>

      {/* Nav buttons */}
      <div className="flex items-center justify-between px-6 pb-6 gap-4">
        <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}
          className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-30"
          style={{ background: '#fff', color: '#111298', border: '1.5px solid #C8D3EE' }}>
          ← Anterior
        </button>
        <button onClick={() => setCurrent(c => Math.min(slides.length - 1, c + 1))} disabled={current === slides.length - 1}
          className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-30 text-white"
          style={{ background: '#111298' }}>
          Siguiente →
        </button>
      </div>

      {/* Swipe hint */}
      {current === 0 && (
        <p className="text-center text-xs pb-4 animate-pulse" style={{ color: '#C8D3EE' }}>
          Desliza para navegar →
        </p>
      )}
    </div>
  );
}

/* ─── Página principal ───────────────────────────────────── */
export default function EbookPage() {
  return (
    <>
      <EbookDesktop />
      <EbookMobile />
    </>
  );
}
