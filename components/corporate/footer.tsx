import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

const QUICK_LINKS = [
  { name: 'Inicio', href: '/' },
  { name: 'Para Empresas', href: '/empresas' },
  { name: 'Catálogo de Cursos', href: '/cursos' },
  // { name: 'ATE / SENCE', href: '/sence' }, // pausado temporalmente
  { name: 'Casos de Éxito', href: '/nosotros' },
];

const SERVICES = [
  { name: 'Capacitación Empresarial', href: '/empresas' },
  { name: 'Educación Continua', href: '/educacion-continua' },
  { name: 'Modalidades', href: '/modalidades' },
  { name: 'Aula Virtual', href: '/aula-virtual' },
  { name: 'Agendar Reunión', href: '/agendar' },
];

function MobileFooter({ year }: { year: number }) {
  const row = 'flex min-h-[48px] items-center gap-3 text-[15px] text-white/85';
  return (
    <div className="md:hidden px-4 py-8">
      <Link href="/" className="mx-auto block w-56 rounded-2xl bg-white p-3">
        <Image src="/logo-otec.png" alt="OTEC El Poder de Crear" width={220} height={80} className="h-auto w-full" />
      </Link>

      <div className="mt-6">
        <a href="tel:+56955222430" className={row}><Phone className="h-5 w-5 shrink-0 text-[#FE6E02]" />+56 9 5522 2430</a>
        <a href="tel:+56933801355" className={row}><Phone className="h-5 w-5 shrink-0 text-[#FE6E02]" />+56 9 3380 1355</a>
        <a href="mailto:contacto@elpoderdecrear.cl" className={row}><Mail className="h-5 w-5 shrink-0 text-[#FE6E02]" />contacto@elpoderdecrear.cl</a>
        <p className={row}><MapPin className="h-5 w-5 shrink-0 text-[#FE6E02]" />Rengo 351, Oficina 901, Edificio Asturias, Los Ángeles, Región del Biobío</p>
        <p className={row}><Clock className="h-5 w-5 shrink-0 text-[#FE6E02]" />Lun–Vie: 9:00–18:00</p>
      </div>

      <div className="mt-4 border-t border-white/10">
        {[
          { title: 'Servicios', links: SERVICES },
          { title: 'Enlaces rápidos', links: QUICK_LINKS },
        ].map((group) => (
          <details key={group.title} className="group border-b border-white/10">
            <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
              {group.title}
              <span aria-hidden className="text-2xl text-[#FE6E02] transition-transform group-open:rotate-45">+</span>
            </summary>
            <nav className="grid grid-cols-2 gap-x-3 pb-3">
              {group.links.map((link) => (
                <Link key={link.name} href={link.href} className="flex min-h-[44px] items-center text-sm text-white/80">
                  {link.name}
                </Link>
              ))}
            </nav>
          </details>
        ))}
      </div>

      <p className="mt-5 text-center text-xs leading-relaxed text-white/55">
        OTEC certificada NCh 2728:2015 y acreditada por SENCE
        <br />© {year} El Poder de Crear
      </p>
    </div>
  );
}

export function CorporateFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer style={{ background: '#090B6E', color: '#fff' }}>
      <MobileFooter year={currentYear} />
      <div className="hidden md:block container mx-auto px-4 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Logo + descripción */}
          <div className="md:col-span-1 space-y-4">
            {/* Panel blanco para el logo */}
            <div style={{
              background: '#fff',
              borderRadius: '16px',
              padding: '16px',
              display: 'block',
              width: '100%',
              boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}>
              <Link href="/" className="inline-block">
                <Image
                  src="/logo-otec.png"
                  alt="OTEC El Poder de Crear"
                  width={220}
                  height={80}
                  className="w-full h-auto object-contain"
                />
              </Link>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>
              Organismo Técnico de Capacitación certificado bajo la Norma Chilena NCh 2728:2015 y acreditado por el SENCE.
            </p>
            <div className="flex gap-2 mt-2">
              <span className="text-[10px] font-semibold px-2 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.8)' }}>
                NCh 2728:2015
              </span>
              <span className="text-[10px] font-semibold px-2 py-1 rounded-full" style={{ background: 'rgba(255,140,66,0.2)', color: '#FE6E02' }}>
                SENCE
              </span>
            </div>
          </div>

          {/* Enlaces rápidos */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>
              Enlaces Rápidos
            </h4>
            <nav className="flex flex-col gap-2">
              {QUICK_LINKS.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-sm transition-colors"
                  style={{ color: 'rgba(255,255,255,0.65)' }}
                  onMouseOver={(e) => (e.currentTarget.style.color = '#FE6E02')}
                  onMouseOut={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.65)')}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* Servicios */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>
              Servicios
            </h4>
            <nav className="flex flex-col gap-2">
              {SERVICES.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="text-sm transition-colors"
                  style={{ color: 'rgba(255,255,255,0.65)' }}
                  onMouseOver={(e) => (e.currentTarget.style.color = '#FE6E02')}
                  onMouseOut={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.65)')}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>
              Contacto
            </h4>
            <div className="flex flex-col gap-3">
              <a href="tel:+56955222430" className="flex items-start gap-2 text-sm transition-colors" style={{ color: 'rgba(255,255,255,0.65)' }}>
                <Phone className="h-4 w-4 mt-0.5 shrink-0 text-[#FE6E02]" />
                +56 9 5522 2430
              </a>
              <a href="tel:+56933801355" className="flex items-start gap-2 text-sm transition-colors" style={{ color: 'rgba(255,255,255,0.65)' }}>
                <Phone className="h-4 w-4 mt-0.5 shrink-0 text-[#FE6E02]" />
                +56 9 3380 1355
              </a>
              <a href="mailto:contacto@elpoderdecrear.cl" className="flex items-start gap-2 text-sm transition-colors" style={{ color: 'rgba(255,255,255,0.65)' }}>
                <Mail className="h-4 w-4 mt-0.5 shrink-0 text-[#FE6E02]" />
                contacto@elpoderdecrear.cl
              </a>
              <span className="flex items-start gap-2 text-sm" style={{ color: 'rgba(255,255,255,0.65)' }}>
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#FE6E02]" />
                Edificio Asturias, Rengo 351, Oficina 901, Los Ángeles, Región del Biobío
              </span>
              <span className="flex items-start gap-2 text-sm" style={{ color: 'rgba(255,255,255,0.65)' }}>
                <Clock className="h-4 w-4 mt-0.5 shrink-0 text-[#FE6E02]" />
                Lun–Vie: 9:00–18:00
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
            &copy; {currentYear} El Poder de Crear. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacidad" className="text-xs transition-colors" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Política de Privacidad
            </Link>
            <Link href="/terminos" className="text-xs transition-colors" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Términos y Condiciones
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
