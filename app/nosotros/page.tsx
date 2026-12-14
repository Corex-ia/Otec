import type { Metadata } from 'next';
import NosotrosClient from './nosotros-client';

export const metadata: Metadata = {
  title: 'Quiénes Somos | El Poder de Crear — OTEC Certificada SENCE',
  description: 'Conoce El Poder de Crear, OTEC certificada bajo la Norma Chilena NCh 2728:2015. Nuestra misión es potenciar el desarrollo de competencias laborales con formación de calidad en Chile.',
  keywords: [
    'quiénes somos OTEC Chile',
    'El Poder de Crear OTEC',
    'NCh 2728 2015',
    'organismo capacitación certificado',
    'historia OTEC Chile',
    'equipo capacitación Chile',
    'misión visión OTEC',
  ],
  openGraph: {
    title: 'Quiénes Somos | El Poder de Crear OTEC',
    description: 'OTEC certificada NCh 2728:2015. Formamos a empresas y profesionales con programas de capacitación de calidad certificada.',
    type: 'website',
  },
};

export default function NosotrosPage() {
  return <NosotrosClient />;
}
