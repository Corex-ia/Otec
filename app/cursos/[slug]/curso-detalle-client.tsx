'use client';
// @ts-nocheck

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  getCourseBySlug,
  getCourseModules,
  getModuleLessons,
  getEnrollment,
} from '@/lib/supabase/data';
import { useAuthStore } from '@/lib/stores/auth-store';
import { Course, ModuleWithLessons } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Clock, BookOpen } from 'lucide-react';
import Image from 'next/image';

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<ModuleWithLessons[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);

  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const fetchCourse = async () => {
      const courseData = await getCourseBySlug(params.slug as string);

      if (courseData) {
        setCourse(courseData as any);

        const mods = await getCourseModules(courseData.id);
        const modulesWithLessons = await Promise.all(
          mods.map(async (mod) => {
            const lessons = await getModuleLessons(mod.id);
            return { ...mod, lessons };
          })
        );
        setModules(modulesWithLessons as any);

        if (user) {
          const enrollment = await getEnrollment(user.id, courseData.id);
          setEnrolled(!!enrollment);
        }
      }

      setLoading(false);
    };

    fetchCourse();
  }, [params.slug, user]);

  const handleStartCourse = () => {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    router.push(`/aula-virtual/cursos/${course?.id}`);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/2"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container mx-auto px-4 py-12">
        <p className="text-center text-muted-foreground">Curso no encontrado</p>
      </div>
    );
  }

  const totalLessons = modules.reduce((acc, module) => acc + module.lessons.length, 0);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {course.image_url && (
            <div className="relative h-96 w-full rounded-lg overflow-hidden">
              <Image
                src={course.image_url}
                alt={course.title}
                fill
                className="object-cover"
              />
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 mb-4">
              {course.area && <Badge variant="outline">{course.area}</Badge>}
            </div>
            <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
            {course.description && (
              <p className="text-lg text-muted-foreground">{course.description}</p>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Certificación</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Se entrega certificado de participación o aprobación, según las condiciones definidas para cada actividad formativa.</p>
            </CardContent>
          </Card>

          {modules.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Contenido del curso</CardTitle>
                <CardDescription>
                  {modules.length} módulos • {totalLessons} lecciones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {modules.map((module, index) => (
                    <AccordionItem key={module.id} value={`module-${index}`}>
                      <AccordionTrigger>
                        {module.title}
                      </AccordionTrigger>
                      <AccordionContent>
                        {module.description && (
                          <p className="text-sm text-muted-foreground mb-4">
                            {module.description}
                          </p>
                        )}
                        <ul className="space-y-2">
                          {module.lessons.map((lesson) => (
                            <li key={lesson.id} className="flex items-center gap-2 text-sm">
                              <BookOpen className="h-4 w-4" />
                              <span>{lesson.title}</span>
                              {lesson.is_free && (
                                <Badge variant="outline" className="ml-auto">Gratis</Badge>
                              )}
                            </li>
                          ))}
                        </ul>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <span>Consultar modalidad y duración</span>
              </div>

              {enrolled ? (
                <Button className="w-full" size="lg" onClick={handleStartCourse}>
                  Continuar curso
                </Button>
              ) : (
                <Button className="w-full" size="lg" onClick={() => router.push('/contacto')}>
                  Solicitar información
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
