import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const TO = ['gestioncomercial@elpoderdecrear.cl'];
const BCC = ['administracion@elpoderdecrear.cl', 'Admingestioninterna@elpoderdecrear.cl'];
const FROM = process.env.LEADS_EMAIL_FROM || 'Sitio web El Poder de Crear <avisos@elpoderdecrear.cl>';
const TYPES: Record<string, string> = { contacto: 'Contacto', agendar: 'Agendar reunión', empresas: 'Empresas' };

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const get = (k: string, max = 200) => String(body?.[k] ?? '').trim().slice(0, max);
  const lead = {
    name: get('name'),
    email: get('email'),
    phone: get('phone', 50),
    company: get('company'),
    message: get('message', 5000),
    type: get('type', 20),
  };
  if (!lead.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) || !TYPES[lead.type]) {
    return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 });
  }

  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  const { error } = await supabase.from('contact_requests').insert(lead);
  if (error) return NextResponse.json({ error: 'No se pudo guardar' }, { status: 500 });

  // El aviso por correo nunca debe hacer fallar una solicitud ya guardada.
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn('Aviso de lead no enviado: falta RESEND_API_KEY');
  } else {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: FROM,
          to: TO,
          bcc: BCC,
          reply_to: lead.email,
          subject: `Nueva solicitud (${TYPES[lead.type]}): ${lead.name}`,
          text: [
            `Formulario: ${TYPES[lead.type]}`,
            `Nombre: ${lead.name}`,
            `Empresa: ${lead.company || '-'}`,
            `Email: ${lead.email}`,
            `Teléfono: ${lead.phone || '-'}`,
            '',
            lead.message,
            '',
            'Ver en Leads: https://otec-sooty.vercel.app/crm/leads',
          ].join('\n'),
        }),
      });
      if (!res.ok) console.error('Aviso de lead rechazado:', res.status, await res.text());
    } catch (e) {
      console.error('Aviso de lead falló:', e);
    }
  }
  return NextResponse.json({ ok: true });
}
