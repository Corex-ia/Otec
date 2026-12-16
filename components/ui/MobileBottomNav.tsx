'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, CheckSquare, BookMarked, Building2 } from 'lucide-react';

const CRM_NAV = [
  { href: '/crm', icon: LayoutDashboard, label: 'Inicio' },
  { href: '/crm/deals', icon: Building2, label: 'Deals' },
  { href: '/crm/tareas', icon: CheckSquare, label: 'Tareas' },
  { href: '/crm/leads', icon: Users, label: 'Leads' },
  { href: '/crm/bitacora', icon: BookMarked, label: 'Bitácora' },
];

const AULA_NAV = [
  { href: '/aula-virtual', icon: LayoutDashboard, label: 'Inicio' },
  { href: '/aula-virtual/cursos', icon: BookMarked, label: 'Cursos' },
  { href: '/crm/tareas', icon: CheckSquare, label: 'Tareas' },
];

export function MobileBottomNav({ type }: { type: 'crm' | 'aula' }) {
  const pathname = usePathname();
  const nav = type === 'crm' ? CRM_NAV : AULA_NAV;

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex border-t"
      style={{
        background: '#fff',
        borderColor: '#C8D3EE',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {nav.map(({ href, icon: Icon, label }) => {
        const active = pathname === href || (href !== '/crm' && href !== '/aula-virtual' && pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center gap-1 py-2.5 transition-colors"
            style={{ color: active ? '#1E2E8C' : '#7A8AB0' }}
          >
            <div
              className="h-7 w-7 rounded-lg flex items-center justify-center transition-all"
              style={{ background: active ? '#EBF0FF' : 'transparent' }}
            >
              <Icon className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
            </div>
            <span className="text-[10px] font-semibold leading-none">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
