import type { Metadata } from 'next';
import { getCourseBySlug } from '@/lib/supabase/data';
import CursoDetalleClient from './curso-detalle-client';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const course = await getCourseBySlug(params.slug);
    if (course) {
      return {
        title: `${course.title} | El Poder de Crear OTEC`,
        description: course.description
          ? course.description.slice(0, 160)
          : `Curso de capacitación: ${course.title}. Solicita información en El Poder de Crear, OTEC acreditada en Chile.`,
        keywords: [
          course.title,
          'curso SENCE Chile',
          'capacitación certificada',
          'OTEC El Poder de Crear',
          'franquicia tributaria',
        ],
        openGraph: {
          title: `${course.title} | El Poder de Crear OTEC`,
          description: course.description
            ? course.description.slice(0, 160)
            : `Curso de capacitación: ${course.title}`,
          type: 'website',
        },
      };
    }
  } catch {
    // fall through to default
  }

  return {
    title: 'Curso de Capacitación SENCE | El Poder de Crear',
    description: 'Curso de capacitación. Solicita información en El Poder de Crear, OTEC acreditada en Chile.',
    openGraph: {
      title: 'Curso SENCE | El Poder de Crear OTEC',
      description: 'Curso de capacitación en OTEC acreditada en Chile.',
      type: 'website',
    },
  };
}

export default function CourseDetailPage() {
  return <CursoDetalleClient />;
}
