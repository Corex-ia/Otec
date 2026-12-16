'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth-store';
import {
  getMyTasks,
  createTask,
  updateTaskStatus,
  getUsers,
  Task,
  UserProfile,
} from '@/lib/supabase/tasks';
import { CheckSquare, Plus, X, ChevronRight, Calendar, User, ArrowRight, Search, List, Columns } from 'lucide-react';
import { MobileBottomNav } from '@/components/ui/MobileBottomNav';

const C = {
  primary: '#1E2E8C',
  accent: '#FE6E02',
  bg: '#F8F7FF',
  border: '#C8D3EE',
  text: '#0D1A4A',
  muted: '#7A8AB0',
  lightBg: '#EBF0FF',
};

const STATUS_LABELS: Record<string, string> = {
  pendiente: 'Pendiente',
  en_proceso: 'En Proceso',
  finalizada: 'Finalizada',
  cancelada: 'Cancelada',
};

const NEXT_STATUS: Record<string, Task['status']> = {
  pendiente: 'en_proceso',
  en_proceso: 'finalizada',
};

const PRIORITY_CONFIG = {
  alta: { label: 'Alta', color: '#DC2626', bg: '#FEF2F2' },
  media: { label: 'Media', color: '#FE6E02', bg: '#FFF7ED' },
  baja: { label: 'Baja', color: '#16A34A', bg: '#F0FDF4' },
};

function PriorityBadge({ priority }: { priority: string }) {
  const cfg = PRIORITY_CONFIG[priority as keyof typeof PRIORITY_CONFIG] || PRIORITY_CONFIG.media;
  return (
    <span
      className="text-xs font-semibold px-2 py-0.5 rounded-full"
      style={{ color: cfg.color, background: cfg.bg }}
    >
      {cfg.label}
    </span>
  );
}

function TaskCard({
  task,
  onStatusChange,
}: {
  task: Task;
  onStatusChange: (id: string, status: Task['status']) => void;
}) {
  const next = NEXT_STATUS[task.status];
  const isOverdue =
    task.due_date && task.status !== 'finalizada'
      ? new Date(task.due_date) < new Date()
      : false;

  return (
    <div
      className="rounded-xl border p-4 bg-white space-y-3"
      style={{ borderColor: C.border }}
    >
      <div className="flex items-start justify-between gap-2">
        <PriorityBadge priority={task.priority} />
      </div>
      <p className="text-sm font-semibold leading-snug" style={{ color: C.text }}>
        {task.title}
      </p>
      {task.description && (
        <p className="text-xs line-clamp-2" style={{ color: C.muted }}>
          {task.description}
        </p>
      )}
      {task.assignees && task.assignees.length > 0 && (
        <div className="flex items-center gap-1.5">
          <User className="h-3.5 w-3.5 shrink-0" style={{ color: C.muted }} />
          <span className="text-xs" style={{ color: C.muted }}>
            {task.assignees.map((a) => a.full_name || a.email).join(', ')}
          </span>
        </div>
      )}
      {task.due_date && (
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5 shrink-0" style={{ color: isOverdue ? '#DC2626' : C.muted }} />
          <span
            className="text-xs font-medium"
            style={{ color: isOverdue ? '#DC2626' : C.muted }}
          >
            {new Date(task.due_date + 'T00:00:00').toLocaleDateString('es-CL', {
              day: 'numeric',
              month: 'short',
            })}
            {isOverdue && ' — Vencida'}
          </span>
        </div>
      )}
      {next && (
        <button
          onClick={() => onStatusChange(task.id, next)}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors hover:opacity-90"
          style={{ background: C.lightBg, color: C.primary }}
        >
          <ArrowRight className="h-3.5 w-3.5" />
          Mover a {STATUS_LABELS[next]}
        </button>
      )}
    </div>
  );
}

export default function TareasPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('todas');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'media',
    due_date: '',
    assignee_ids: [] as string[],
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getMyTasks(user.uid || user.id).then(setTasks),
      getUsers().then(setUsers),
    ]).finally(() => setLoading(false));
  }, [user]);

  const handleStatusChange = async (id: string, status: Task['status']) => {
    await updateTaskStatus(id, status);
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const task = await createTask(form);
      setTasks((prev) => [task, ...prev]);
      setForm({ title: '', description: '', priority: 'media', due_date: '', assignee_ids: [] });
      setShowForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const toggleAssignee = (uid: string) => {
    setForm((f) => ({
      ...f,
      assignee_ids: f.assignee_ids.includes(uid)
        ? f.assignee_ids.filter((id) => id !== uid)
        : [...f.assignee_ids, uid],
    }));
  };

  const filtered = tasks.filter((t) => {
    const matchSearch =
      !search || t.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'todas' || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const columns = ['pendiente', 'en_proceso', 'finalizada'] as const;

  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');

  return (
    <div className="min-h-screen pb-16 md:pb-0" style={{ background: C.bg }}>
      {/* Topbar */}
      <div
        className="flex items-center justify-between px-3 md:px-6 h-14 border-b shrink-0 sticky top-0 z-10"
        style={{ borderColor: C.border, background: '#fff' }}
      >
        <div className="flex items-center gap-2 md:gap-3">
          <button
            onClick={() => router.push('/crm')}
            className="text-sm font-medium flex items-center gap-1 hover:opacity-70 transition-opacity"
            style={{ color: C.muted }}
          >
            ← <span className="hidden sm:inline ml-0.5">Volver al CRM</span>
          </button>
          <span className="hidden sm:inline" style={{ color: C.border }}>|</span>
          <div className="flex items-center gap-1.5">
            <CheckSquare className="h-4 w-4 md:h-5 md:w-5" style={{ color: C.primary }} />
            <span className="font-bold text-sm" style={{ color: C.text }}>Mis Tareas</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* View toggle — only desktop */}
          <div className="hidden md:flex items-center gap-1 border rounded-lg p-1" style={{ borderColor: C.border }}>
            <button
              onClick={() => setViewMode('list')}
              className="p-1.5 rounded transition-colors"
              style={{ background: viewMode === 'list' ? C.lightBg : 'transparent', color: viewMode === 'list' ? C.primary : C.muted }}
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className="p-1.5 rounded transition-colors"
              style={{ background: viewMode === 'kanban' ? C.lightBg : 'transparent', color: viewMode === 'kanban' ? C.primary : C.muted }}
            >
              <Columns className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 px-3 md:px-4 py-2 rounded-lg text-white text-sm font-semibold transition-opacity hover:opacity-90"
            style={{ background: C.primary }}
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nueva tarea</span>
          </button>
        </div>
      </div>

      {/* Mobile: list view */}
      <div className="md:hidden p-3 space-y-3">
        {/* Search + filter */}
        <div className="flex items-center gap-2 rounded-lg border px-3 py-2" style={{ background: '#fff', borderColor: C.border }}>
          <Search className="h-4 w-4 shrink-0" style={{ color: C.muted }} />
          <input
            type="text"
            placeholder="Buscar tareas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: C.text }}
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {['todas', 'pendiente', 'en_proceso', 'finalizada'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors"
              style={filterStatus === s
                ? { background: C.primary, color: '#fff', borderColor: C.primary }
                : { background: '#fff', color: C.muted, borderColor: C.border }}
            >
              {s === 'todas' ? 'Todas' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="text-xs text-center py-6" style={{ color: C.muted }}>Cargando...</p>
        ) : filtered.length === 0 ? (
          <p className="text-xs text-center py-8" style={{ color: C.muted }}>No hay tareas</p>
        ) : (
          <div className="space-y-2">
            {filtered.map((task) => (
              <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} />
            ))}
          </div>
        )}
      </div>

      {/* Desktop: sidebar + kanban/list */}
      <div className="hidden md:flex h-[calc(100vh-56px)]">
        {/* Sidebar filtros */}
        <div
          className="w-64 shrink-0 border-r overflow-y-auto p-4 space-y-3"
          style={{ borderColor: C.border, background: '#fff' }}
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: C.muted }} />
            <input
              type="text"
              placeholder="Buscar tareas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border text-sm outline-none focus:border-[#1E2E8C]"
              style={{ borderColor: C.border, background: C.bg, color: C.text }}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {['todas', 'pendiente', 'en_proceso', 'finalizada'].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className="px-3 py-1 rounded-full text-xs font-semibold border transition-colors"
                style={filterStatus === s
                  ? { background: C.primary, color: '#fff', borderColor: C.primary }
                  : { background: '#fff', color: C.muted, borderColor: C.border }}
              >
                {s === 'todas' ? 'Todas' : STATUS_LABELS[s]}
              </button>
            ))}
          </div>
          {loading ? (
            <p className="text-xs text-center py-6" style={{ color: C.muted }}>Cargando...</p>
          ) : filtered.length === 0 ? (
            <p className="text-xs text-center py-6" style={{ color: C.muted }}>No hay tareas</p>
          ) : (
            <div className="space-y-2">
              {filtered.map((task) => (
                <div key={task.id} className="p-3 rounded-lg border" style={{ borderColor: C.border, background: C.bg }}>
                  <div className="flex items-start gap-2">
                    <PriorityBadge priority={task.priority} />
                    <span className="text-xs px-2 py-0.5 rounded-full border" style={{ color: C.muted, borderColor: C.border }}>
                      {STATUS_LABELS[task.status]}
                    </span>
                  </div>
                  <p className="text-sm font-medium mt-1.5 line-clamp-2" style={{ color: C.text }}>{task.title}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kanban o lista */}
        {viewMode === 'kanban' ? (
          <div className="flex-1 overflow-x-auto p-6">
            <div className="flex gap-4 h-full" style={{ minWidth: '660px' }}>
              {columns.map((col) => {
                const colTasks = tasks.filter((t) => t.status === col);
                return (
                  <div key={col} className="flex-1 flex flex-col min-w-[200px]">
                    <div className="flex items-center justify-between px-4 py-3 rounded-t-xl" style={{ background: C.primary }}>
                      <span className="text-sm font-bold text-white">{STATUS_LABELS[col]}</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{ background: 'rgba(255,255,255,0.2)' }}>{colTasks.length}</span>
                    </div>
                    <div className="flex-1 rounded-b-xl border border-t-0 p-3 space-y-3 overflow-y-auto" style={{ borderColor: C.border, background: '#F4F5FB' }}>
                      {colTasks.length === 0
                        ? <p className="text-xs text-center py-8" style={{ color: C.muted }}>Sin tareas</p>
                        : colTasks.map((task) => <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} />)
                      }
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-3 max-w-2xl">
              {loading ? (
                <p className="text-sm text-center py-8" style={{ color: C.muted }}>Cargando...</p>
              ) : filtered.length === 0 ? (
                <p className="text-sm text-center py-8" style={{ color: C.muted }}>No hay tareas</p>
              ) : filtered.map((task) => <TaskCard key={task.id} task={task} onStatusChange={handleStatusChange} />)}
            </div>
          </div>
        )}
      </div>

      <MobileBottomNav type="crm" />

      {/* Modal nueva tarea */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 px-0 md:px-4">
          <div className="bg-white rounded-t-2xl md:rounded-2xl shadow-2xl w-full max-w-lg p-5 md:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold" style={{ color: C.text }}>Nueva Tarea</h2>
              <button onClick={() => setShowForm(false)} style={{ color: C.muted }}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="text-xs font-semibold block mb-1" style={{ color: C.muted }}>
                  TÍTULO *
                </label>
                <input
                  required
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Nombre de la tarea"
                  className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:border-[#1E2E8C]"
                  style={{ borderColor: C.border, color: C.text }}
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1" style={{ color: C.muted }}>
                  DESCRIPCIÓN
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Detalle de la tarea..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border text-sm outline-none focus:border-[#1E2E8C] resize-none"
                  style={{ borderColor: C.border, color: C.text }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold block mb-1" style={{ color: C.muted }}>
                    PRIORIDAD
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                    style={{ borderColor: C.border, color: C.text }}
                  >
                    <option value="alta">Alta</option>
                    <option value="media">Media</option>
                    <option value="baja">Baja</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1" style={{ color: C.muted }}>
                    FECHA LÍMITE
                  </label>
                  <input
                    type="date"
                    value={form.due_date}
                    onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                    style={{ borderColor: C.border, color: C.text }}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-2" style={{ color: C.muted }}>
                  ASIGNAR A
                </label>
                <div className="max-h-36 overflow-y-auto space-y-1 border rounded-lg p-2" style={{ borderColor: C.border }}>
                  {users.map((u) => (
                    <label
                      key={u.id}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-[#EBF0FF]"
                    >
                      <input
                        type="checkbox"
                        checked={form.assignee_ids.includes(u.id)}
                        onChange={() => toggleAssignee(u.id)}
                        className="rounded"
                      />
                      <span className="text-sm" style={{ color: C.text }}>
                        {u.full_name || u.email}
                      </span>
                      <span className="text-xs ml-auto capitalize" style={{ color: C.muted }}>
                        {u.role}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-2.5 rounded-lg border text-sm font-semibold"
                  style={{ borderColor: C.border, color: C.muted }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-lg text-white text-sm font-semibold transition-opacity hover:opacity-90"
                  style={{ background: C.primary }}
                >
                  {saving ? 'Guardando...' : 'Crear Tarea'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
