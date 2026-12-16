'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const casos = [
  { titulo: 'Educación Ambiental', entidad: 'Subsecretaría Fuerzas Armadas / Estado Verde', participantes: 60, horas: 4 },
  { titulo: 'Eficiencia Energética', entidad: 'Senado de Chile', participantes: 26, horas: 12 },
  { titulo: 'Elaboración Agroprocesados', entidad: 'Municipalidad de Santa Bárbara', participantes: 15, horas: 16 },
  { titulo: 'Gestión y Marketing', entidad: 'Municipalidad de Nacimiento', participantes: 16, horas: 16 },
  { titulo: 'Bienestar Socioemocional', entidad: 'DAEM Santa Bárbara', participantes: 40, horas: 8 },
  { titulo: 'Primeros Auxilios y RCP', entidad: 'Municipalidad Los Ángeles', participantes: 8, horas: 6 },
  { titulo: 'Gestión Ambiental', entidad: 'Servicio Local Puerto Cordillera', participantes: 20, horas: 8 },
  { titulo: 'Mosaico y Muralismo', entidad: 'Municipalidad de Nacimiento', participantes: 16, horas: 8 },
  { titulo: 'Manejo del Duelo', entidad: 'Municipalidad de Yungay', participantes: 9, horas: 8 },
];

const pages = [
  // Página 0 — Portada / Contacto
  {
    id: 'portada',
    content: (
      <div className="flex flex-col h-full justify-between p-8">
        <div className="flex flex-col items-center gap-4 mt-4">
          <Image src="/logo-otec.png" alt="OTEC El Poder de Crear" width={200} height={70} className="w-48 object-contain" />
          <div className="w-16 h-1 rounded-full" style={{ background: '#FF8C42' }} />
          <h1 className="text-2xl font-bold text-center leading-tight" style={{ color: '#101198' }}>
            Experiencias que<br />transforman
          </h1>
          <p className="text-sm text-center" style={{ color: '#7A8AB0' }}>
            Más que capacitación, transformamos
          </p>
        </div>
        <div className="space-y-3 mt-6">
          <div className="rounded-xl p-4" style={{ background: '#F0F2FF', border: '1px solid #C8D3EE' }}>
            <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#101198' }}>Contáctanos</p>
            <div className="space-y-1 text-sm" style={{ color: '#0D1A4A' }}>
              <p>📱 WhatsApp: +56 9 3380 1355</p>
              <p>✉️ contacto@elpoderdecrear.cl</p>
              <p>📸 @otecelpoderdecrear</p>
              <p>📍 Rengo 351, Edif. Asturias, Piso 9, Of. 901<br />&nbsp;&nbsp;&nbsp;&nbsp;Los Ángeles, Chile</p>
            </div>
          </div>
          <div className="rounded-xl p-3" style={{ background: '#FFF4EE', border: '1px solid #FFD5B0' }}>
            <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: '#FF8C42' }}>Yáñez y Asociados</p>
            <p className="text-xs" style={{ color: '#0D1A4A' }}>Asesoría Contable · +56 9 9295 0444<br />contacto@yanezyasociados.cl</p>
          </div>
        </div>
      </div>
    ),
  },
  // Página 1 — Misión y Visión
  {
    id: 'mision',
    content: (
      <div className="flex flex-col h-full p-8 gap-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#FF8C42' }}>Nuestra</span>
          <h2 className="text-xl font-bold" style={{ color: '#101198' }}>Misión</h2>
          <p className="text-sm mt-2 leading-relaxed" style={{ color: '#0D1A4A' }}>
            Somos un Organismo Técnico de Capacitación (OTEC) comprometido con el desarrollo del capital humano en Chile. Diseñamos y ejecutamos programas formativos de alta calidad, orientados a fortalecer las competencias laborales y personales de trabajadores, profesionales y organizaciones, aportando al crecimiento económico y social del país.
          </p>
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#FF8C42' }}>Nuestra</span>
          <h2 className="text-xl font-bold" style={{ color: '#101198' }}>Visión</h2>
          <p className="text-sm mt-2 leading-relaxed" style={{ color: '#0D1A4A' }}>
            Ser reconocidos a nivel nacional como un referente en capacitación y formación continua, distinguiéndonos por la excelencia académica, la innovación pedagógica y el impacto real en el desarrollo de las personas y las organizaciones con las que trabajamos.
          </p>
        </div>
        <div className="mt-auto">
          <p className="text-xs font-semibold uppercase tracking-wide mb-3" style={{ color: '#7A8AB0' }}>Modalidades</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: '🏫', label: 'Presencial' },
              { icon: '💻', label: 'Online' },
              { icon: '🔀', label: 'Híbrido' },
            ].map(m => (
              <div key={m.label} className="flex flex-col items-center gap-1 p-3 rounded-xl text-center" style={{ background: '#F0F2FF', border: '1px solid #C8D3EE' }}>
                <span className="text-2xl">{m.icon}</span>
                <span className="text-xs font-semibold" style={{ color: '#101198' }}>{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  // Página 2 — Casos de éxito
  {
    id: 'casos',
    content: (
      <div className="flex flex-col h-full p-8">
        <div className="mb-4">
          <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#FF8C42' }}>Casos de</span>
          <h2 className="text-xl font-bold" style={{ color: '#101198' }}>Éxito</h2>
          <p className="text-xs mt-1" style={{ color: '#7A8AB0' }}>Instituciones que confían en nosotros</p>
        </div>
        <div className="flex flex-col gap-2 overflow-auto flex-1">
          {casos.map((c, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: i % 2 === 0 ? '#F0F2FF' : '#FFF4EE', border: `1px solid ${i % 2 === 0 ? '#C8D3EE' : '#FFD5B0'}` }}>
              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: i % 2 === 0 ? '#101198' : '#FF8C42' }}>
                {c.participantes}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: '#0D1A4A' }}>{c.titulo}</p>
                <p className="text-xs truncate" style={{ color: '#7A8AB0' }}>{c.entidad}</p>
              </div>
              <div className="flex-shrink-0 text-right">
                <p className="text-xs font-bold" style={{ color: '#101198' }}>{c.horas}h</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  // Página 3 — CTA
  {
    id: 'cta',
    content: (
      <div className="flex flex-col h-full p-8 items-center justify-center text-center gap-6">
        <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: '#101198' }}>
          <span className="text-4xl">🎓</span>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: '#101198' }}>
            Nos adaptamos a<br />tus necesidades
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: '#7A8AB0' }}>
            Diseñamos cada programa formativo a la medida de tu organización, con metodologías innovadoras y docentes certificados.
          </p>
        </div>
        <div className="space-y-2 w-full">
          <div className="p-3 rounded-xl text-sm font-medium" style={{ background: '#101198', color: '#fff' }}>
            ✅ Certificado NCh 2728:2015
          </div>
          <div className="p-3 rounded-xl text-sm font-medium" style={{ background: '#FF8C42', color: '#fff' }}>
            ✅ Acreditado SENCE
          </div>
          <div className="p-3 rounded-xl text-sm font-medium" style={{ background: '#F0F2FF', color: '#101198', border: '1px solid #C8D3EE' }}>
            📞 +56 9 5522 2430
          </div>
        </div>
        <Link href="/contacto" className="inline-block px-6 py-3 rounded-xl font-semibold text-sm text-white mt-2" style={{ background: '#101198' }}>
          Solicitar información
        </Link>
      </div>
    ),
  },
];

export default function EbookPage() {
  const [current, setCurrent] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');

  const goTo = (idx: number, dir: 'next' | 'prev') => {
    if (flipping || idx < 0 || idx >= pages.length) return;
    setDirection(dir);
    setFlipping(true);
    setTimeout(() => {
      setCurrent(idx);
      setFlipping(false);
    }, 400);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4" style={{ background: 'linear-gradient(135deg, #EBF0FF 0%, #F8F7FF 50%, #FFF4EE 100%)' }}>
      <div className="text-center mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#FF8C42' }}>Folleto Digital</p>
        <h1 className="text-3xl font-bold" style={{ color: '#101198' }}>OTEC El Poder de Crear</h1>
      </div>

      {/* Book container */}
      <div className="relative" style={{ perspective: '1200px' }}>
        {/* Book shadow */}
        <div className="absolute inset-x-4 bottom-0 h-8 blur-xl opacity-30 rounded-full" style={{ background: '#101198', transform: 'translateY(16px)' }} />

        {/* Book pages stack effect */}
        <div className="relative" style={{ width: '340px' }}>
          {/* Back pages for depth */}
          <div className="absolute inset-0 rounded-2xl" style={{ background: '#fff', transform: 'translate(4px, 4px)', opacity: 0.5 }} />
          <div className="absolute inset-0 rounded-2xl" style={{ background: '#fff', transform: 'translate(2px, 2px)', opacity: 0.7 }} />

          {/* Spine */}
          <div className="absolute left-0 top-2 bottom-2 w-3 rounded-l-lg" style={{ background: '#101198', transform: 'translateX(-6px) rotateY(-20deg)', transformOrigin: 'right center' }} />

          {/* Main page */}
          <div
            className="relative rounded-2xl overflow-hidden"
            style={{
              height: '480px',
              background: '#fff',
              boxShadow: '0 20px 60px rgba(16,17,152,0.15), 0 4px 20px rgba(0,0,0,0.1)',
              transform: flipping
                ? direction === 'next'
                  ? 'rotateY(-15deg) scale(0.97)'
                  : 'rotateY(15deg) scale(0.97)'
                : 'rotateY(0deg) scale(1)',
              transition: 'transform 0.4s cubic-bezier(0.4,0,0.2,1)',
              transformOrigin: direction === 'next' ? 'left center' : 'right center',
            }}
          >
            {/* Page number indicator top */}
            <div className="absolute top-3 right-4 flex gap-1 z-10">
              {pages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i, i > current ? 'next' : 'prev')}
                  className="w-2 h-2 rounded-full transition-all"
                  style={{ background: i === current ? '#101198' : '#C8D3EE' }}
                />
              ))}
            </div>

            {/* Page content */}
            <div className="h-full overflow-hidden">
              {pages[current].content}
            </div>

            {/* Bottom gradient */}
            <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none" style={{ background: 'linear-gradient(to top, rgba(255,255,255,0.9), transparent)' }} />
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-6 mt-8">
        <button
          onClick={() => goTo(current - 1, 'prev')}
          disabled={current === 0 || flipping}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-30"
          style={{ background: '#fff', color: '#101198', border: '1.5px solid #C8D3EE', boxShadow: '0 2px 8px rgba(16,17,152,0.08)' }}
        >
          ← Anterior
        </button>

        <span className="text-sm font-medium" style={{ color: '#7A8AB0' }}>
          {current + 1} / {pages.length}
        </span>

        <button
          onClick={() => goTo(current + 1, 'next')}
          disabled={current === pages.length - 1 || flipping}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-30"
          style={{ background: '#101198', color: '#fff', boxShadow: '0 2px 8px rgba(16,17,152,0.2)' }}
        >
          Siguiente →
        </button>
      </div>

      {/* Page titles */}
      <div className="flex gap-3 mt-6 flex-wrap justify-center">
        {[{ label: 'Contacto' }, { label: 'Misión y Visión' }, { label: 'Casos de Éxito' }, { label: '¿Por qué nosotros?' }].map((t, i) => (
          <button
            key={i}
            onClick={() => goTo(i, i > current ? 'next' : 'prev')}
            className="text-xs px-3 py-1.5 rounded-full font-medium transition-all"
            style={{
              background: i === current ? '#101198' : '#fff',
              color: i === current ? '#fff' : '#7A8AB0',
              border: '1px solid #C8D3EE',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
