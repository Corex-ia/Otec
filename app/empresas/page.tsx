import type { Metadata } from 'next';
import EmpresasClient from './empresas-client';

export const metadata: Metadata = {
  title: 'Capacitación para Empresas con Franquicia SENCE | El Poder de Crear',
  description: 'Soluciones de capacitación empresarial certificada SENCE para optimizar el uso de la franquicia tributaria. Diagnóstico, diseño e implementación de programas a medida en Chile.',
  keywords: [
    'capacitación empresas Chile',
    'franquicia tributaria SENCE',
    'OTEC empresas',
    'capacitación a medida',
    'desarrollo organizacional',
    'capacitación laboral Chile',
    'programas corporativos SENCE',
    'NCh 2728 empresas',
  ],
  openGraph: {
    title: 'Capacitación Empresarial con Franquicia SENCE | El Poder de Crear',
    description: 'Optimiza el uso de tu franquicia tributaria SENCE. Programas de capacitación a medida para empresas, diseñados y ejecutados por OTEC certificada.',
    type: 'website',
  },
};

export default function EmpresasPage() {
  return <EmpresasClient />;
}
