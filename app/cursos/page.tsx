import type { Metadata } from 'next';
import CursosClient from './cursos-client';

export const metadata: Metadata = {
  title: 'Catálogo de Cursos de Capacitación SENCE | El Poder de Crear',
  description: 'Explora nuestro catálogo de cursos de capacitación certificados por SENCE en Chile. Liderazgo, gestión, habilidades blandas, tecnología y más. Modalidades presencial, online y blended.',
  keywords: [
    'cursos SENCE Chile',
    'catálogo capacitación',
    'cursos certificados OTEC',
    'liderazgo capacitación',
    'gestión empresarial cursos',
    'habilidades blandas Chile',
    'cursos online SENCE',
    'capacitación presencial Chile',
    'franquicia tributaria cursos',
  ],
  openGraph: {
    title: 'Catálogo de Cursos SENCE | El Poder de Crear OTEC',
    description: 'Cursos de capacitación certificados SENCE en liderazgo, gestión, tecnología y habilidades blandas. Modalidades presencial, online y blended.',
    type: 'website',
  },
};

export default function CursosPage() {
  return <CursosClient />;
}
