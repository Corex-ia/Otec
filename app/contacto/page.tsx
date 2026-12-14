import type { Metadata } from 'next';
import ContactoClient from './contacto-client';

export const metadata: Metadata = {
  title: 'Contacto | El Poder de Crear — OTEC Chile',
  description: 'Contáctanos para diseñar tu programa de capacitación con franquicia SENCE. Atendemos empresas e instituciones en todo Chile. Respuesta en menos de 24 horas.',
  keywords: [
    'contacto OTEC Chile',
    'cotizar capacitación SENCE',
    'contactar OTEC',
    'presupuesto capacitación empresarial',
    'El Poder de Crear contacto',
    'asesoría franquicia tributaria',
  ],
  openGraph: {
    title: 'Contacto | El Poder de Crear OTEC',
    description: 'Contáctanos para diseñar tu plan de capacitación con franquicia SENCE. Atendemos todo Chile.',
    type: 'website',
  },
};

export default function ContactoPage() {
  return <ContactoClient />;
}
