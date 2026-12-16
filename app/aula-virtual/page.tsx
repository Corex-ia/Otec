'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/stores/auth-store';
import {
  getUserEnrollments,
  getCourseById,
  getUserCertificates,
  getProfile,
  getUserLessonProgress,
  EnrollmentDoc,
  CourseDoc,
  CertificateDoc,
} from '@/lib/supabase/data';
import { supabase } from '@/lib/supabase/client';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Award, Zap, CheckCircle2, TrendingUp, Calendar, PlayCircle, CheckSquare } from 'lucide-react';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { MobileBottomNav } from '@/components/ui/MobileBottomNav';
import { getMyTasks, Task } from '@/lib/supabase/tasks';
import Image from 'next/image';

const C = {
  primary: '#1E2E8C',
  accent: '#FE6E02',
  bg: '#F8F7FF',
  border: '#C8D3EE',
  text: '#0D1A4A',
  muted: '#7A8AB0',
  lightBg: '#EBF0FF',
};

interface EnrollmentWithCourse extends EnrollmentDoc {
  course: CourseDoc | null;
}

interface CertificateWithTitle extends CertificateDoc {
  courseTitle: string;
}

interface Stats {
  activeCourses: number;
  completedLessons: number;
  avgProgress: number;
  nextEvent: { title: string; start_date: string } | null;
}

export default function LumenDashboard() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const [enrollments, setEnrollments] = useState<EnrollmentWithCourse[]>([]);
  const [certificates, setCertificates] = useState<CertificateWithTitle[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [stats, setStats] = useState<Stats>({ activeCourses: 0, completedLessons: 0, avgProgress: 0, nextEvent: null });
  const [dataLoading, setDataLoading] = useState(true);
  const [myTasks, setMyTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!user) { router.push('/auth/login?redirect=/aula-virtual'); return; }

    const loadData = async () => {
      const [userEnrollments, userCertificates, userProfile, lessonProgress, nextEventRes] = await Promise.all([
        getUserEnrollments(user.id),
        getUserCertificates(user.id),
        getProfile(user.id),
        getUserLessonProgress(user.id),
        supabase.from('events').select('title, start_date').gt('start_date', new Date().toISOString()).order('start_date').limit(1),
      ]);

      setTotalPoints(userProfile?.total_points ?? 0);

      const enrollmentsWithCourses = await Promise.all(
        userEnrollments.map(async (enrollment) => {
          const course = await getCourseById(enrollment.course_id);
          return { ...enrollment, course };
        })
      );

      const sortedEnrollments = enrollmentsWithCourses.sort(
        (a, b) => new Date(b.enrolled_at).getTime() - new Date(a.enrolled_at).getTime()
      );

      const certTitles = await Promise.all(
        userCertificates.map(async (cert) => {
          const course = await getCourseById(cert.course_id);
          return { ...cert, courseTitle: course?.title || 'Curso desconocido' };
        })
      );

      const active = sortedEnrollments.filter(e => (e.progress ?? 0) < 100);
      const avgProgress = active.length > 0
        ? Math.round(active.reduce((sum, e) => sum + (e.progress ?? 0), 0) / active.length)
        : 0;

      setStats({
        activeCourses: active.length,
        completedLessons: lessonProgress.filter(lp => lp.completed).length,
        avgProgress,
        nextEvent: nextEventRes.data?.[0] ?? null,
      });

      setEnrollments(sortedEnrollments);
      setCertificates(certTitles);

      // Load tasks assigned to this user
      getMyTasks(user.id).then(setMyTasks).catch(() => {});

      setDataLoading(false);
    };

    loadData();
  }, [user, loading, router]);

  if (loading || dataLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/2"></div>
          <div className="h-32 bg-muted rounded"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  const inProgressCourse = enrollments.find(e => (e.progress ?? 0) > 0 && (e.progress ?? 0) < 100);

  return (
    <div className="min-h-screen pb-16 md:pb-0" style={{ background: C.bg }}>
      {/* Mobile top bar */}
      <div className="md:hidden sticky top-0 z-10 flex items-center justify-between px-4 h-14 border-b" style={{ background: '#fff', borderColor: C.border }}>
        <div>
          <div className="text-sm font-bold" style={{ color: C.text }}>Aula Virtual</div>
          <div className="text-[10px]" style={{ color: C.muted }}>El Poder de Crear</div>
        </div>
        <div className="flex items-center gap-2">
          {user?.id && <NotificationBell userId={user.id} />}
          <div className="flex items-center gap-1.5 bg-yellow-50 border border-yellow-200 rounded-lg px-2.5 py-1.5">
            <Zap className="h-3.5 w-3.5 fill-yellow-400 text-yellow-500" />
            <span className="text-sm font-bold text-yellow-800">{totalPoints.toLocaleString()}</span>
          </div>
        </div>
      </div>

    <div className="container mx-auto px-3 md:px-4 py-5 md:py-12 space-y-5 md:space-y-8">
      {/* Header — desktop only */}
      <div className="hidden md:flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold mb-2" style={{ color: C.text }}>Mi Aprendizaje</h1>
          <p style={{ color: C.muted }}>Continúa donde lo dejaste</p>
        </div>
        <div className="flex items-center gap-3 self-start">
          {user?.id && <NotificationBell userId={user.id} />}
          <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
            <Zap className="h-5 w-5 fill-yellow-400 text-yellow-500" />
            <div>
              <p className="text-xs text-yellow-600 font-medium">Mis Puntos</p>
              <p className="text-2xl font-bold text-yellow-800 leading-none">{totalPoints.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile section title */}
      <div className="md:hidden">
        <h1 className="text-lg font-bold" style={{ color: C.text }}>Mi Aprendizaje</h1>
        <p className="text-xs" style={{ color: C.muted }}>Continúa donde lo dejaste</p>
      </div>

      {/* Stats tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {[
          { icon: <BookOpen className="h-5 w-5" style={{ color: C.primary }} />, value: stats.activeCourses, label: 'Cursos activos', bg: C.lightBg },
          { icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />, value: stats.completedLessons, label: 'Lecciones completadas', bg: '#ECFDF5' },
          { icon: <TrendingUp className="h-5 w-5" style={{ color: C.accent }} />, value: `${stats.avgProgress}%`, label: 'Progreso promedio', bg: '#FFF7ED' },
          {
            icon: <Calendar className="h-5 w-5 text-[#111298]" />,
            value: stats.nextEvent
              ? new Date(stats.nextEvent.start_date).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' })
              : '—',
            label: stats.nextEvent ? stats.nextEvent.title : 'Sin clases próximas',
            bg: '#E8E8FF',
          },
        ].map((tile, i) => (
          <div key={i} className="rounded-xl border bg-white p-3.5 md:p-5 flex flex-col gap-1.5 md:gap-2" style={{ borderColor: C.border }}>
            <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ background: tile.bg }}>
              {tile.icon}
            </div>
            <div className="text-xl md:text-2xl font-bold" style={{ color: C.text }}>{tile.value}</div>
            <div className="text-[10px] md:text-xs leading-tight" style={{ color: C.muted }}>{tile.label}</div>
          </div>
        ))}
      </div>

      {/* Continuar aprendiendo */}
      {inProgressCourse && inProgressCourse.course && (
        <div
          className="rounded-2xl border p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5"
          style={{ borderColor: C.primary + '40', background: 'linear-gradient(135deg, #F8F7FF 0%, #EBF0FF 100%)' }}
        >
          <div className="h-14 w-14 rounded-xl flex items-center justify-center shrink-0" style={{ background: C.primary }}>
            <PlayCircle className="h-7 w-7 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: C.accent }}>Continuar aprendiendo</div>
            <div className="text-base font-bold mb-2 truncate" style={{ color: C.text }}>{inProgressCourse.course.title}</div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full" style={{ background: C.border }}>
                <div className="h-full rounded-full transition-all" style={{ width: `${inProgressCourse.progress}%`, background: `linear-gradient(90deg, ${C.primary}, ${C.accent})` }} />
              </div>
              <span className="text-xs font-semibold shrink-0" style={{ color: C.primary }}>{Math.round(inProgressCourse.progress)}%</span>
            </div>
          </div>
          <Link
            href={`/aula-virtual/cursos/${inProgressCourse.course_id}`}
            className="shrink-0 px-5 py-2.5 rounded-lg font-semibold text-sm text-white transition-opacity hover:opacity-90"
            style={{ background: C.primary }}
          >
            Continuar
          </Link>
        </div>
      )}

      {/* Mis Cursos */}
      <section>
        <h2 className="text-lg md:text-2xl font-bold mb-3 md:mb-4 flex items-center gap-2" style={{ color: C.text }}>
          <BookOpen className="h-6 w-6" style={{ color: C.primary }} />
          Mis Cursos
        </h2>

        {enrollments.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((enrollment) => (
              <Card key={enrollment.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                {enrollment.course?.image_url && (
                  <div className="relative h-48 w-full">
                    <Image src={enrollment.course.image_url} alt={enrollment.course.title} fill className="object-cover" />
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="line-clamp-2">{enrollment.course?.title}</CardTitle>
                  <CardDescription>Progreso: {Math.round(enrollment.progress)}%</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary transition-all" style={{ width: `${enrollment.progress || 0}%` }} />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full">
                    <Link href={`/aula-virtual/cursos/${enrollment.course_id}`}>
                      {enrollment.progress === 0 ? 'Comenzar' : 'Continuar'}
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border overflow-hidden" style={{ borderColor: C.border }}>
            <div className="px-8 py-14 flex flex-col items-center text-center" style={{ background: 'linear-gradient(135deg, #F8F7FF 0%, #EBF0FF 100%)' }}>
              <div className="h-20 w-20 rounded-full flex items-center justify-center mb-6" style={{ background: C.lightBg }}>
                <BookOpen className="h-10 w-10" style={{ color: C.primary }} />
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: C.text }}>Aún no tienes cursos asignados</h3>
              <p className="text-sm leading-relaxed max-w-md mb-6" style={{ color: C.muted }}>
                Tu matrícula está siendo procesada. En breve tendrás acceso a tus cursos. Si crees que esto es un error, contacta a tu coordinador.
              </p>
              <Link href="/contacto" className="px-6 py-3 rounded-lg font-semibold text-white transition-colors hover:opacity-90" style={{ background: C.primary }}>
                Contactar coordinador
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Mis Tareas Asignadas */}
      {myTasks.filter(t => t.status !== 'finalizada' && t.status !== 'cancelada').length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2" style={{ color: C.text }}>
            <CheckSquare className="h-6 w-6" style={{ color: C.accent }} />
            Mis Tareas
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myTasks
              .filter(t => t.status !== 'finalizada' && t.status !== 'cancelada')
              .map((task) => {
                const isOverdue = task.due_date && new Date(task.due_date) < new Date();
                const statusColor = task.status === 'en_proceso' ? '#1E2E8C' : '#FE6E02';
                const statusLabel = task.status === 'en_proceso' ? 'En Proceso' : 'Pendiente';
                return (
                  <div
                    key={task.id}
                    className="rounded-xl border p-4 space-y-2"
                    style={{ borderColor: C.border, background: '#fff' }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full"
                        style={{ color: statusColor, background: statusColor + '20' }}
                      >
                        {statusLabel}
                      </span>
                      {isOverdue && (
                        <span className="text-xs font-medium text-red-600">Vencida</span>
                      )}
                    </div>
                    <p className="text-sm font-semibold" style={{ color: C.text }}>
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs line-clamp-2" style={{ color: C.muted }}>
                        {task.description}
                      </p>
                    )}
                    {task.due_date && (
                      <p className="text-xs" style={{ color: isOverdue ? '#DC2626' : C.muted }}>
                        Fecha límite: {new Date(task.due_date + 'T00:00:00').toLocaleDateString('es-CL')}
                      </p>
                    )}
                  </div>
                );
              })}
          </div>
        </section>
      )}

      {/* Certificados */}
      {certificates.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2" style={{ color: C.text }}>
            <Award className="h-6 w-6" style={{ color: C.primary }} />
            Mis Certificados
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates.map((certificate) => (
              <Card key={certificate.id}>
                <CardHeader>
                  <CardTitle className="line-clamp-2">{certificate.courseTitle}</CardTitle>
                  <CardDescription>Emitido el {new Date(certificate.issued_at).toLocaleDateString()}</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button variant="outline" asChild className="w-full">
                    <a href={certificate.certificate_url} target="_blank" rel="noopener noreferrer">Descargar certificado</a>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
    </div>
      <MobileBottomNav type="aula" />
    </div>
  );
}
