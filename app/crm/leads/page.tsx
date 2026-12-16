'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, Phone, Building2, MessageSquare, Calendar, Search, RefreshCw } from 'lucide-react';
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
    <div style={{ minHeight: '100vh', background: C.bg, fontFamily: 'system-ui, sans-serif' }}>
      {/* Header */}
      <div style={{ background: C.white, borderBottom: `1px solid ${C.border}`, padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <Link href="/crm" style={{ color: C.muted, display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none', fontSize: 14 }}>
          <ArrowLeft size={16} /> Volver al CRM
        </Link>
        <div style={{ flex: 1 }}>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: C.text }}>Leads y Solicitudes</h1>
          <p style={{ margin: 0, fontSize: 13, color: C.muted }}>{leads.length} solicitudes recibidas</p>
        </div>
        <button onClick={load} style={{ background: 'none', border: `1px solid ${C.border}`, borderRadius: 8, padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: C.muted, fontSize: 13 }}>
          <RefreshCw size={14} /> Actualizar
        </button>
      </div>

      <div style={{ display: 'flex', height: 'calc(100vh - 65px)' }}>
        {/* Lista */}
        <div style={{ width: 380, background: C.white, borderRight: `1px solid ${C.border}`, display: 'flex', flexDirection: 'column' }}>
          {/* Búsqueda */}
          <div style={{ padding: '12px 16px', borderBottom: `1px solid ${C.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 8, padding: '8px 12px' }}>
              <Search size={14} color={C.muted} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Buscar por nombre, email o empresa..."
                style={{ border: 'none', background: 'none', outline: 'none', flex: 1, fontSize: 13, color: C.text }}
              />
            </div>
          </div>

          {/* Items */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {loading ? (
              <div style={{ padding: 32, textAlign: 'center', color: C.muted }}>Cargando...</div>
            ) : filtered.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: C.muted }}>
                {search ? 'Sin resultados' : 'Aún no hay solicitudes'}
              </div>
            ) : filtered.map(lead => (
              <div
                key={lead.id}
                onClick={() => setSelected(lead)}
                style={{
                  padding: '14px 16px',
                  borderBottom: `1px solid ${C.border}`,
                  cursor: 'pointer',
                  background: selected?.id === lead.id ? C.lightBg : 'transparent',
                  borderLeft: selected?.id === lead.id ? `3px solid ${C.primary}` : '3px solid transparent',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, fontSize: 14, color: C.text }}>{lead.name}</span>
                  <span style={{
                    fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 500,
                    background: `${TYPE_COLORS[lead.type] || '#6B7280'}18`,
                    color: TYPE_COLORS[lead.type] || '#6B7280',
                  }}>
                    {TYPE_LABELS[lead.type] || lead.type}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 2 }}>{lead.email}</div>
                {lead.company && <div style={{ fontSize: 12, color: C.muted }}>{lead.company}</div>}
                <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{fmt(lead.created_at)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Detalle */}
        <div style={{ flex: 1, padding: 32, overflowY: 'auto' }}>
          {!selected ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: C.muted }}>
              <MessageSquare size={48} strokeWidth={1} style={{ marginBottom: 16, opacity: 0.4 }} />
              <p style={{ margin: 0, fontSize: 15 }}>Selecciona una solicitud para ver el detalle</p>
            </div>
          ) : (
            <div style={{ maxWidth: 600 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{ width: 48, height: 48, borderRadius: 24, background: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.white, fontWeight: 700, fontSize: 20 }}>
                  {selected.name[0].toUpperCase()}
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: C.text }}>{selected.name}</h2>
                  <span style={{
                    fontSize: 12, padding: '2px 10px', borderRadius: 20, fontWeight: 500,
                    background: `${TYPE_COLORS[selected.type] || '#6B7280'}18`,
                    color: TYPE_COLORS[selected.type] || '#6B7280',
                  }}>
                    {TYPE_LABELS[selected.type] || selected.type}
                  </span>
                </div>
              </div>

              <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24, marginBottom: 16 }}>
                <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 600, color: C.muted, textTransform: 'uppercase', letterSpacing: 1 }}>Información de contacto</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <Row icon={<Mail size={16} color={C.primary} />} label="Email" value={selected.email} />
                  {selected.phone && <Row icon={<Phone size={16} color={C.primary} />} label="Teléfono" value={selected.phone} />}
                  {selected.company && <Row icon={<Building2 size={16} color={C.primary} />} label="Empresa" value={selected.company} />}
                  <Row icon={<Calendar size={16} color={C.primary} />} label="Fecha" value={fmt(selected.created_at)} />
                </div>
              </div>

              {selected.message && (
                <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, padding: 24 }}>
                  <h3 style={{ margin: '0 0 12px', fontSize: 14, fontWeight: 600, color: C.muted, textTransform: 'uppercase', letterSpacing: 1 }}>Mensaje</h3>
                  <p style={{ margin: 0, fontSize: 15, color: C.text, lineHeight: 1.6 }}>{selected.message}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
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
