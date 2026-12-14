import type { Metadata } from 'next';
import EducacionContinuaClient from './educacion-continua-client';

export const metadata: Metadata = {
  title: 'Educación Continua y Cursos para Personas | El Poder de Crear',
  description: 'Cursos abiertos de educación continua certificados por SENCE para profesionales y trabajadores en Chile. Inscripción flexible, certificación oficial y metodología práctica.',
  keywords: [
    'educación continua Chile',
    'cursos para personas SENCE',
    'capacitación individual',
    'cursos abiertos Chile',
    'certificación profesional',
    'actualización laboral',
    'OTEC cursos abiertos',
    'desarrollo profesional Chile',
  ],
  openGraph: {
    title: 'Educación Continua para Personas | El Poder de Crear OTEC',
    description: 'Cursos abiertos y certificados por SENCE. Inscripción flexible, horarios adaptables y certificación oficial para profesionales y trabajadores en Chile.',
    type: 'website',
  },
};

export default function EducacionContinuaPage() {
  return <EducacionContinuaClient />;
}
