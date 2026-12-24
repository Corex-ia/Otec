import Link from 'next/link';
import { Phone, FileText, Calendar } from 'lucide-react';

const item = 'flex min-h-[56px] flex-col items-center justify-center gap-1 text-xs font-semibold active:bg-[#EBF0FF]';

/** Barra de acciones fija para celular: las tres cosas que un visitante viene a hacer. */
export function MobileActionBar() {
  return (
    <nav
      aria-label="Contacto rápido"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-[#C8D3EE] bg-white md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <a href="tel:+56955222430" className={`${item} text-[#111298]`}>
        <Phone className="h-5 w-5" />
        Llamar
      </a>
      <Link href="/contacto" className={`${item} !bg-[#FE6E02] text-white`}>
        <FileText className="h-5 w-5" />
        Cotizar
      </Link>
      <Link href="/agendar" className={`${item} text-[#111298]`}>
        <Calendar className="h-5 w-5" />
        Agendar
      </Link>
    </nav>
  );
}
