'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/stores/auth-store';
import {
  getDeals,
  getDealsCount,
  getCompanies,
  getPendingTasks,
  getClosedDealsRevenue,
  type Deal as DealDoc,
  type Task as TaskDoc,
} from '@/lib/supabase/crm';
import { Button } from '@/components/ui/button';
import { DollarSign, Building2, SquareCheck as CheckSquare, TrendingUp, Chrome as Home, ChevronRight, Search, Sun, LogOut, ChartBar as BarChart2, Settings, BookMarked, BarChart3, Users } from 'lucide-react';
import { NotificationBell } from '@/components/ui/NotificationBell';
import { MobileBottomNav } from '@/components/ui/MobileBottomNav';
import { ContentUploadForm } from '@/components/crm/content-upload-form';
import { LessonMeetForm } from '@/components/crm/lesson-meet-form';
import { CourseBuilder } from '@/components/crm/course-builder';
import { CourseInstructorForm } from '@/components/crm/course-instructor-form';
import { SenceReportsPanel } from '@/components/crm/sence-reports-panel';
import { supabase } from '@/lib/supabase/client';

type MainTab = 'comercial' | 'operaciones' | 'finanzas';
type SubTab = 'dashboard' | 'cursos' | 'contenido' | 'sence';

const MAIN_TABS: { key: MainTab; label: string }[] = [
  { key: 'comercial', label: 'Comercial' },
  { key: 'operaciones', label: 'Operaciones' },
  { key: 'finanzas', label: 'Finanzas' },
];

const SUB_TABS: { key: SubTab; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'sence', label: 'Reportes SENCE' },
  { key: 'cursos', label: 'Gestión de Cursos' },
  { key: 'contenido', label: 'Contenido' },
];

const ROLE_LABELS: Record<string, string> = {
  superadmin: 'Super Admin',
  admin: 'Administrador',
  ejecutivo: 'Ejecutivo Comercial',
  vendedor: 'Vendedor',
  instructor: 'Instructor / Relator',
  student: 'Alumno',
};

function canAccess(role: string | undefined, feature: 'finanzas' | 'operaciones' | 'admin_tools'): boolean {
  if (!role) return false;
  if (['superadmin', 'admin'].includes(role)) return true;
  if (feature === 'finanzas') return false;
  if (feature === 'operaciones') return role === 'ejecutivo';
  return false;
}

function CRMTopbar() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);

  const initials = (profile?.full_name || user?.email || 'U')
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth/login');
  };

  return (
    <div
      className="flex items-center justify-between px-3 md:px-6 h-14 border-b shrink-0"
      style={{ borderColor: '#C8D3EE', background: '#fff' }}
    >
      <div className="flex items-center gap-2 md:gap-3">
        <div
          className="h-8 w-8 md:h-9 md:w-9 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
          style={{ background: 'linear-gradient(135deg, #1E2E8C, #2A3FA8)' }}
        >
          PC
        </div>
        <div className="leading-none">
          <div className="text-sm font-bold text-[#0D1A4A]">PORTAL CRM</div>
          <div className="text-[10px] text-[#FE6E02] font-medium hidden sm:block">El Poder de Crear</div>
        </div>
        <span
          className="hidden sm:inline text-[11px] font-semibold px-2 py-0.5 rounded-full border"
          style={{ color: '#FE6E02', borderColor: '#FE6E02', background: '#FFF3E8' }}
        >
          Interno
        </span>
      </div>

      <div className="flex items-center gap-0.5 md:gap-1">
        <button className="hidden md:flex p-2 rounded-lg text-[#7A8AB0] hover:text-[#1E2E8C] hover:bg-[#EBF0FF] transition-colors">
          <Search className="h-4 w-4" />
        </button>
        <Link
          href="/"
          className="hidden md:flex p-2 rounded-lg text-[#7A8AB0] hover:text-[#1E2E8C] hover:bg-[#EBF0FF] transition-colors"
        >
          <Home className="h-4 w-4" />
        </Link>

        {user?.id && <NotificationBell userId={user.id} />}

        <div className="flex items-center gap-1.5 ml-1 pl-2 md:pl-3 border-l border-[#C8D3EE]">
          <div
            className="h-8 w-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ background: 'linear-gradient(135deg, #1E2E8C, #2A3FA8)' }}
          >
            {initials}
          </div>
          <div className="hidden md:block leading-none">
            <div className="text-sm font-semibold text-[#0D1A4A]">
              {profile?.full_name?.split(' ')[0] || 'Usuario'}
            </div>
            <div className="text-[10px] text-[#7A8AB0]">
              {ROLE_LABELS[profile?.role || ''] || profile?.role || ''}
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="p-1.5 rounded-lg text-[#7A8AB0] hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CRMDashboard() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const loading = useAuthStore((state) => state.loading);

  const [mainTab, setMainTab] = useState<MainTab>('comercial');
  const [subTab, setSubTab] = useState<SubTab>('dashboard');

  const [deals, setDeals] = useState<DealDoc[]>([]);
  const [tasks, setTasks] = useState<TaskDoc[]>([]);
  const [dealsCount, setDealsCount] = useState(0);
  const [companiesCount, setCompaniesCount] = useState(0);
  const [tasksCount, setTasksCount] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/auth/login?redirect=/crm');
      return;
    }
    if (profile?.role === 'instructor') {
      router.push('/dashboard/instructor');
      return;
    }
    if (profile?.role === 'student') {
      router.push('/aula-virtual');
      return;
    }
    if (profile && !['superadmin', 'admin', 'ejecutivo', 'vendedor'].includes(profile.role)) {
      router.push('/');
      return;
    }

    const loadData = async () => {
      const [dealsData, companiesData, tasksData, revenue, totalDeals] = await Promise.all([
        getDeals(5),
        getCompanies(5),
        getPendingTasks(5),
        getClosedDealsRevenue(),
        getDealsCount(),
      ]);
      setDeals(dealsData);
      setTasks(tasksData);
      setDealsCount(totalDeals);
      setCompaniesCount(companiesData.length);
      setTasksCount(tasksData.length);
      setTotalRevenue(revenue);
      setDataLoading(false);
    };
    loadData();
  }, [user, profile, loading, router]);

  if (loading || dataLoading) {
    return (
      <div className="min-h-screen" style={{ background: '#F8F7FF' }}>
        <div className="h-14 border-b animate-pulse" style={{ background: '#fff', borderColor: '#C8D3EE' }} />
        <div className="p-4 md:p-8 space-y-4">
          <div className="h-7 w-48 rounded-lg bg-[#C8D3EE] animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 md:h-28 rounded-xl bg-[#C8D3EE] animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: 'Oportunidades Activas',
      value: dealsCount,
      icon: DollarSign,
      color: '#1E2E8C',
      bg: '#EBF0FF',
      href: '/crm/deals',
    },
    {
      title: 'Empresas',
      value: companiesCount,
      icon: Building2,
      color: '#2F5E9E',
      bg: '#EBF2FF',
      href: '/crm/companies',
    },
    {
      title: 'Tareas Pendientes',
      value: tasksCount,
      icon: CheckSquare,
      color: '#FE6E02',
      bg: '#FFF3E8',
      href: '/crm/tasks',
    },
    {
      title: 'Ingresos Cerrados',
      value: `$${totalRevenue.toLocaleString()}`,
      icon: TrendingUp,
      color: '#059669',
      bg: '#ECFDF5',
      href: '/crm/deals',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-16 md:pb-0" style={{ background: '#F8F7FF' }}>
      <CRMTopbar />

      {/* Main tabs — hidden on mobile (use bottom nav instead) */}
      <div className="hidden md:block border-b px-6" style={{ background: '#fff', borderColor: '#C8D3EE' }}>
        <div className="flex">
          {MAIN_TABS.filter((tab) => {
            if (tab.key === 'finanzas') return canAccess(profile?.role, 'finanzas');
            if (tab.key === 'operaciones') return canAccess(profile?.role, 'operaciones');
            return true;
          }).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setMainTab(tab.key)}
              className="px-5 py-3.5 text-sm font-semibold transition-colors"
              style={{
                color: mainTab === tab.key ? '#1E2E8C' : '#7A8AB0',
                borderBottom: mainTab === tab.key ? '2px solid #1E2E8C' : '2px solid transparent',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub tabs */}
      <div className="border-b px-3 md:px-6" style={{ background: '#fff', borderColor: '#C8D3EE' }}>
        <div className="flex gap-1 overflow-x-auto py-1.5 scrollbar-hide">
          {SUB_TABS.filter((tab) => {
            if (['cursos', 'contenido', 'sence'].includes(tab.key)) return canAccess(profile?.role, 'admin_tools');
            return true;
          }).map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSubTab(tab.key)}
              className="flex items-center gap-1.5 px-3 md:px-4 py-2 text-xs md:text-sm font-medium whitespace-nowrap rounded-lg transition-all"
              style={{
                color: subTab === tab.key ? '#1E2E8C' : '#7A8AB0',
                background: subTab === tab.key ? '#EBF0FF' : 'transparent',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Breadcrumb — hidden on mobile */}
      <div
        className="hidden md:flex px-6 py-2.5 border-b items-center gap-1.5 text-sm"
        style={{ background: '#fff', borderColor: '#C8D3EE' }}
      >
        <Home className="h-3.5 w-3.5 text-[#7A8AB0]" />
        <ChevronRight className="h-3.5 w-3.5 text-[#C4C0E0]" />
        <span className="text-[#7A8AB0] capitalize">{mainTab}</span>
        <ChevronRight className="h-3.5 w-3.5 text-[#C4C0E0]" />
        <span className="font-semibold text-[#0D1A4A] capitalize">{subTab}</span>
      </div>

      <div className="flex-1 p-3 md:p-6">
        {subTab === 'dashboard' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-[#0D1A4A]">Dashboard</h1>
                <p className="text-xs md:text-sm text-[#7A8AB0] mt-0.5">
                  Bienvenido, {profile?.full_name?.split(' ')[0] || 'Usuario'}
                </p>
              </div>
              <Button
                className="hidden md:flex items-center gap-2 text-white font-semibold"
                style={{ background: '#1E2E8C', boxShadow: '0 4px 12px rgba(93,63,211,0.3)' }}
              >
                <Settings className="h-4 w-4" />
                Personalizar
              </Button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {stats.map((stat) => (
                <Link key={stat.title} href={stat.href}>
                  <div
                    className="p-3.5 md:p-5 rounded-xl border cursor-pointer hover:shadow-md transition-all"
                    style={{ background: '#fff', borderColor: '#C8D3EE' }}
                  >
                    <div className="flex items-center justify-between mb-2 md:mb-3">
                      <p className="text-[10px] md:text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide leading-tight max-w-[90px] md:max-w-[120px]">
                        {stat.title}
                      </p>
                      <div
                        className="h-7 w-7 md:h-8 md:w-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: stat.bg }}
                      >
                        <stat.icon className="h-3.5 w-3.5 md:h-4 md:w-4" style={{ color: stat.color }} />
                      </div>
                    </div>
                    <div className="text-xl md:text-2xl font-bold text-[#0D1A4A]">{stat.value}</div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Accesos rápidos */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 md:gap-3">
              {canAccess(profile?.role, 'operaciones') && (
                <Link href="/crm/bitacora">
                  <div className="p-4 rounded-xl border cursor-pointer hover:shadow-md transition-all flex items-center gap-3 bg-white" style={{ borderColor: '#C8D3EE' }}>
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#EBF0FF' }}>
                      <BookMarked className="h-5 w-5 text-[#1E2E8C]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0D1A4A]">Bitácora & Procesos</div>
                      <div className="text-xs text-[#7A8AB0] mt-0.5">Plantillas, ejecuciones y notas</div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#C8D3EE] ml-auto shrink-0" />
                  </div>
                </Link>
              )}
              {canAccess(profile?.role, 'operaciones') && (
                <Link href="/crm/reporteria">
                  <div className="p-4 rounded-xl border cursor-pointer hover:shadow-md transition-all flex items-center gap-3 bg-white" style={{ borderColor: '#C8D3EE' }}>
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#FFF7ED' }}>
                      <BarChart3 className="h-5 w-5 text-[#FE6E02]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0D1A4A]">Reportería</div>
                      <div className="text-xs text-[#7A8AB0] mt-0.5">Estado en tiempo real</div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#C8D3EE] ml-auto shrink-0" />
                  </div>
                </Link>
              )}
              <Link href="/crm/deals">
                <div className="p-4 rounded-xl border cursor-pointer hover:shadow-md transition-all flex items-center gap-3 bg-white" style={{ borderColor: '#C8D3EE' }}>
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#ECFDF5' }}>
                    <Building2 className="h-5 w-5 text-[#059669]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0D1A4A]">Oportunidades</div>
                    <div className="text-xs text-[#7A8AB0] mt-0.5">Deals y cursos contratados</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#C8D3EE] ml-auto shrink-0" />
                </div>
              </Link>
              <Link href="/crm/leads">
                <div className="p-4 rounded-xl border cursor-pointer hover:shadow-md transition-all flex items-center gap-3 bg-white" style={{ borderColor: '#C8D3EE' }}>
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#EEF2FF' }}>
                    <Users className="h-5 w-5 text-[#4F46E5]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0D1A4A]">Leads</div>
                    <div className="text-xs text-[#7A8AB0] mt-0.5">Solicitudes de contacto</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#C8D3EE] ml-auto shrink-0" />
                </div>
              </Link>
              <Link href="/crm/tareas">
                <div className="p-4 rounded-xl border cursor-pointer hover:shadow-md transition-all flex items-center gap-3 bg-white" style={{ borderColor: '#C8D3EE' }}>
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: '#FFF7ED' }}>
                    <CheckSquare className="h-5 w-5 text-[#FE6E02]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0D1A4A]">Mis Tareas</div>
                    <div className="text-xs text-[#7A8AB0] mt-0.5">Tablero y asignaciones</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#C8D3EE] ml-auto shrink-0" />
                </div>
              </Link>
            </div>

            <div className="grid lg:grid-cols-2 gap-4">
              <div
                className="rounded-xl border p-5"
                style={{ background: '#fff', borderColor: '#C8D3EE' }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <BarChart2 className="h-4 w-4 text-[#1E2E8C]" />
                  <h3 className="font-semibold text-[#0D1A4A]">Estado en Tiempo Real</h3>
                  <span
                    className="ml-auto flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{ background: '#ECFDF5', color: '#059669' }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#059669]" />
                    Conectado
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-t border-[#F3F1FC]">
                  <span className="text-sm text-[#3A4A7A]">Eventos recibidos:</span>
                  <span className="text-sm font-bold text-[#0D1A4A]">0</span>
                </div>
              </div>

              <div
                className="rounded-xl border p-5"
                style={{ background: '#fff', borderColor: '#C8D3EE' }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="h-4 w-4 text-[#1E2E8C]" />
                  <h3 className="font-semibold text-[#0D1A4A]">Ventas Mensuales</h3>
                </div>
                <p className="text-sm text-[#7A8AB0] mb-3">Comparación vs meta del mes</p>
                {deals.length > 0 ? (
                  <div className="space-y-0">
                    {deals.slice(0, 3).map((deal) => (
                      <div
                        key={deal.id}
                        className="flex items-center justify-between py-2.5 border-t border-[#F3F1FC]"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#0D1A4A]">{deal.title}</p>
                          <p className="text-xs text-[#7A8AB0] capitalize">{deal.status}</p>
                        </div>
                        <p className="text-sm font-bold text-[#1E2E8C]">
                          ${Number(deal.value).toLocaleString()}
                        </p>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      asChild
                      className="w-full mt-3 border-[#C8D3EE] text-[#1E2E8C] hover:bg-[#EBF0FF] hover:border-[#1E2E8C]"
                    >
                      <Link href="/crm/deals">Ver todas</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-[#7A8AB0]">No hay oportunidades activas</p>
                  </div>
                )}
              </div>
            </div>

            {tasks.length > 0 && (
              <div
                className="rounded-xl border p-5"
                style={{ background: '#fff', borderColor: '#C8D3EE' }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <CheckSquare className="h-4 w-4 text-[#FE6E02]" />
                  <h3 className="font-semibold text-[#0D1A4A]">Tareas Pendientes</h3>
                </div>
                <div className="divide-y divide-[#F3F1FC]">
                  {tasks.map((task) => (
                    <div key={task.id} className="flex items-start gap-3 py-2.5">
                      <div
                        className="h-5 w-5 rounded-full border-2 mt-0.5 shrink-0"
                        style={{ borderColor: '#FE6E02' }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#0D1A4A] truncate">{task.title}</p>
                        {task.due_date && (
                          <p className="text-xs text-[#7A8AB0]">
                            Vence: {new Date(task.due_date).toLocaleDateString('es-CL')}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  asChild
                  className="w-full mt-3 border-[#C8D3EE] text-[#1E2E8C] hover:bg-[#EBF0FF] hover:border-[#1E2E8C]"
                >
                  <Link href="/crm/tasks">Ver todas las tareas</Link>
                </Button>
              </div>
            )}
          </div>
        )}

        {subTab === 'sence' && (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-[#0D1A4A]">Reportes SENCE</h1>
              <p className="text-sm text-[#7A8AB0] mt-0.5">Gestión y reportería normativa SENCE</p>
            </div>
            <SenceReportsPanel />
          </div>
        )}

        {subTab === 'cursos' && (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-[#0D1A4A]">Gestión de Cursos</h1>
              <p className="text-sm text-[#7A8AB0] mt-0.5">Administra cursos, instructores y sesiones</p>
            </div>
            <CourseInstructorForm />
            <CourseBuilder />
            <LessonMeetForm />
          </div>
        )}

        {subTab === 'contenido' && (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl font-bold text-[#0D1A4A]">Contenido</h1>
              <p className="text-sm text-[#7A8AB0] mt-0.5">Gestiona recursos y materiales de cursos</p>
            </div>
            <div className="grid lg:grid-cols-2 gap-4">
              <ContentUploadForm />
            </div>
          </div>
        )}
      </div>

      {/* Uso interno badge — hidden on mobile to avoid overlap with bottom nav */}
      <div
        className="hidden md:flex fixed bottom-4 right-4 items-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-xl"
        style={{ background: '#DC2626' }}
      >
        <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
        USO INTERNO - PORTAL COMERCIAL
      </div>

      <MobileBottomNav type="crm" />
    </div>
  );
}
