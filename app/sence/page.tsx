import type { Metadata } from 'next';
import SenceClient from './sence-client';

export const metadata: Metadata = {
  title: 'Franquicia Tributaria SENCE: Cómo Funciona | El Poder de Crear',
  description: 'Aprende a usar la franquicia tributaria SENCE para capacitar a tus trabajadores sin costo. OTEC certificada te guía en todo el proceso: postulación, ejecución y rendición en Chile.',
  keywords: [
    'franquicia tributaria SENCE',
    'cómo usar SENCE',
    'capacitación sin costo empresas',
    'OTEC SENCE Chile',
    'proceso franquicia tributaria',
    'impuesto primera categoría capacitación',
    'beneficio tributario capacitación',
    'SENCE empresas Chile',
    'postulación SENCE',
  ],
  openGraph: {
    title: 'Franquicia Tributaria SENCE | El Poder de Crear OTEC',
    description: 'Guía completa sobre cómo usar la franquicia tributaria SENCE para capacitar a tus trabajadores. OTEC certificada te acompaña en todo el proceso.',
    type: 'website',
  },
};

export default function SencePage() {
  return <SenceClient />;
}
