import type { Metadata } from 'next';
import HomeClient from './home-client';

export const metadata: Metadata = {
  title: 'El Poder de Crear — OTEC Certificada SENCE Chile',
  description: 'Organismo Técnico de Capacitación (OTEC) certificado NCh 2728:2015. Programas de capacitación empresarial con franquicia tributaria SENCE para empresas y profesionales en Chile.',
  keywords: [
    'OTEC Chile',
    'capacitación SENCE',
    'franquicia tributaria',
    'capacitación empresarial',
    'organismo técnico de capacitación',
    'NCh 2728',
    'El Poder de Crear',
    'cursos certificados Chile',
    'capacitación laboral',
    'desarrollo de competencias',
  ],
  openGraph: {
    title: 'El Poder de Crear — OTEC Certificada SENCE Chile',
    description: 'OTEC certificada NCh 2728:2015. Capacitación empresarial con franquicia tributaria SENCE. Aprendes hoy, lideras mañana.',
    type: 'website',
  },
};

export default function HomePage() {
  return <HomeClient />;
}
