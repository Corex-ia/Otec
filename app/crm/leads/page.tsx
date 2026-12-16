'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, Phone, Building2, MessageSquare, Calendar, Search, RefreshCw, X } from 'lucide-react';
import { MobileBottomNav } from '@/components/ui/MobileBottomNav';
import { supabase } from '@/lib/supabase/client';

const C = {
  primary: '#1E2E8C', accent: '#FE6E02', bg: '#F8F7FF',
  white: '#fff', border: '#C8D3EE', text: '#0D1A4A',
  muted: '#7A8AB0', lightBg: '#EBF0FF',
};

const TYPE_LABELS: Record<string, string> = {
  contacto: 'Contacto',
  agendar: 'Agendar reunión',
  empresas: 'Empresas',
  educacion: 'Educación Continua',
};

const TYPE_COLORS: Record<string, string> = {
  contacto: '#3B82F6',
  agendar: '#111298',
  empresas: '#1E2E8C',
  educacion: '#10B981',
};

interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  message?: string;
  type: string;
  created_at: string;
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Lead | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('contact_requests')
      .select('*')
      .order('created_at', { ascending: false });
    setLeads(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = leads.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.email.toLowerCase().includes(search.toLowerCase()) ||
    (l.company || '').toLowerCase().includes(search.toLowerCase())
  );

  const fmt = (d: string) => new Date(d).toLocaleDateString('es-CL', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  return (
    <div className="min-h-screen pb-16 md:pb-0" style={{ background: C.bg, fontFamily: 'system-ui, sans-serif' }}>
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center gap-3 px-4 md:px-6 py-3 md:py-4 border-b" style={{ background: C.white, borderColor: C.border }}>
        <Link href="/crm" className="flex items-center gap-1 text-sm" style={{ color: C.muted, textDecoration: 'none' }}>
          <ArrowLeft size={16} />
          <span className="hidden sm:inline">Volver al CRM</span>
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-base md:text-xl font-bold truncate" style={{ color: C.text }}>Leads y Solicitudes</h1>
          <p className="text-xs" style={{ color: C.muted }}>{leads.length} solicitudes</p>
        </div>
        <button onClick={load} className="flex items-center gap-1.5 text-xs border rounded-lg px-3 py-2" style={{ borderColor: C.border, color: C.muted }}>
          <RefreshCw size={13} />
          <span className="hidden sm:inline">Actualizar</span>
        </button>
      </div>

      {/* Mobile: stacked list / detail — Desktop: side by side */}
      <div className="flex h-[calc(100vh-57px)]">
        {/* Lista — full width on mobile when no selected, hidden when selected */}
        <div
          className={`${selected ? 'hidden md:flex' : 'flex'} flex-col border-r`}
          style={{ width: '100%', maxWidth: 380, background: C.white, borderColor: C.border }}
        >
          <div className="p-3 border-b" style={{ borderColor: C.border }}>
            <div className="flex items-center gap-2 rounded-lg border px-3 py-2" style={{ background: C.bg, borderColor: C.border }}>
              <Search size={14} color={C.muted} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar..."
                className="flex-1 bg-transparent outline-none text-sm"
                style={{ color: C.text }}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center text-sm" style={{ color: C.muted }}>Cargando...</div>
            ) : filtered.length === 0 ? (
              <div className="p-8 text-center text-sm" style={{ color: C.muted }}>
                {search ? 'Sin resultados' : 'Aún no hay solicitudes'}
              </div>
            ) : filtered.map(lead => (
              <div
                key={lead.id}
                onClick={() => setSelected(lead)}
                className="px-4 py-3.5 border-b cursor-pointer transition-colors"
                style={{
                  borderColor: C.border,
                  background: selected?.id === lead.id ? C.lightBg : 'transparent',
                  borderLeft: selected?.id === lead.id ? `3px solid ${C.primary}` : '3px solid transparent',
                }}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="font-semibold text-sm truncate" style={{ color: C.text }}>{lead.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0" style={{
                    background: `${TYPE_COLORS[lead.type] || '#6B7280'}18`,
                    color: TYPE_COLORS[lead.type] || '#6B7280',
                  }}>
                    {TYPE_LABELS[lead.type] || lead.type}
                  </span>
                </div>
                <div className="text-xs truncate" style={{ color: C.muted }}>{lead.email}</div>
                {lead.company && <div className="text-xs truncate" style={{ color: C.muted }}>{lead.company}</div>}
                <div className="text-[10px] mt-1" style={{ color: C.muted }}>{fmt(lead.created_at)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Detalle — full width on mobile when selected */}
        <div
          className={`${selected ? 'flex' : 'hidden md:flex'} flex-1 overflow-y-auto`}
          style={{ background: C.bg }}
        >
          {!selected ? (
            <div className="flex flex-col items-center justify-center w-full" style={{ color: C.muted }}>
              <MessageSquare size={48} strokeWidth={1} className="mb-4 opacity-40" />
              <p className="text-sm">Selecciona una solicitud para ver el detalle</p>
            </div>
          ) : (
            <div className="w-full p-4 md:p-8 max-w-2xl">
              {/* Back button on mobile */}
              <button
                onClick={() => setSelected(null)}
                className="md:hidden flex items-center gap-1.5 text-sm mb-4"
                style={{ color: C.muted }}
              >
                <ArrowLeft size={16} /> Volver a la lista
              </button>

              <div className="flex items-center gap-3 mb-5">
                <div className="h-12 w-12 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0" style={{ background: C.primary }}>
                  {selected.name[0].toUpperCase()}
                </div>
                <div>
                  <h2 className="text-lg md:text-xl font-bold" style={{ color: C.text }}>{selected.name}</h2>
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-medium" style={{
                    background: `${TYPE_COLORS[selected.type] || '#6B7280'}18`,
                    color: TYPE_COLORS[selected.type] || '#6B7280',
                  }}>
                    {TYPE_LABELS[selected.type] || selected.type}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border p-4 md:p-6 mb-4" style={{ background: C.white, borderColor: C.border }}>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: C.muted }}>Información de contacto</h3>
                <div className="space-y-3">
                  <Row icon={<Mail size={15} color={C.primary} />} label="Email" value={selected.email} />
                  {selected.phone && <Row icon={<Phone size={15} color={C.primary} />} label="Teléfono" value={selected.phone} />}
                  {selected.company && <Row icon={<Building2 size={15} color={C.primary} />} label="Empresa" value={selected.company} />}
                  <Row icon={<Calendar size={15} color={C.primary} />} label="Fecha" value={fmt(selected.created_at)} />
                </div>
              </div>

              {selected.message && (
                <div className="rounded-xl border p-4 md:p-6" style={{ background: C.white, borderColor: C.border }}>
                  <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: C.muted }}>Mensaje</h3>
                  <p className="text-sm leading-relaxed" style={{ color: C.text }}>{selected.message}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <MobileBottomNav type="crm" />
    </div>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      {icon}
      <span style={{ fontSize: 13, color: '#7A8AB0', width: 80, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 14, color: '#0D1A4A', fontWeight: 500 }}>{value}</span>
    </div>
  );
}
