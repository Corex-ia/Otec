'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  getAllDeals, getAllCompanies, createDeal, updateDeal,
  getStudentsByCompany, getPublishedCourses, getEnrolledUserIds, enrollStudentsInCourse,
  type Deal, type Company, type StudentProfile, type CourseOption,
} from '@/lib/supabase/crm';
import {
  getRunsByDeal, getTemplates, createRun,
  type ProcessRun, type ProcessTemplate,
} from '@/lib/supabase/bitacora';
import {
  ArrowLeft, Plus, Building2, DollarSign, Calendar, ChevronRight,
  ListChecks, BookMarked, CheckCircle2, Clock, Circle, Loader2,
  X, AlertCircle, Tag, User, Pencil, Save, GraduationCap,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase/client';

const C = {
  primary: '#1E2E8C', accent: '#FF8C42', bg: '#F8F7FF',
  white: '#fff', border: '#C8D3EE', text: '#0D1A4A',
  muted: '#7A8AB0', lightBg: '#EBF0FF',
};

const STATUS_OPTIONS = ['negociacion', 'contrato', 'ejecucion', 'facturado', 'cerrado'];
const STATUS_LABELS: Record<string, string> = {
  negociacion: 'Negociación',
  contrato:    'Contrato firmado',
  ejecucion:   'En ejecución',
  facturado:   'Facturado',
  cerrado:     'Cerrado ✓',
};
const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  negociacion: { bg: '#FEF3C7', color: '#D97706' },
  contrato:    { bg: '#EBF0FF', color: '#1E2E8C' },
  ejecucion:   { bg: '#F0FDF4', color: '#16A34A' },
  facturado:   { bg: '#F5F3FF', color: '#7C3AED' },
  cerrado:     { bg: '#ECFDF5', color: '#059669' },
};

function statusBadge(s: string) {
  const c = STATUS_COLORS[s] ?? STATUS_COLORS.negociacion;
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: c.bg, color: c.color }}>
      {STATUS_LABELS[s] ?? s}
    </span>
  );
}

function progressBar(done: number, total: number) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full" style={{ background: C.border }}>
        <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: pct === 100 ? '#10B981' : C.accent }} />
      </div>
      <span className="text-xs font-medium" style={{ color: C.muted }}>{done}/{total}</span>
    </div>
  );
}

// ─── Enroll Modal ─────────────────────────────────────────────────────────────

function EnrollModal({
  deal,
  company,
  onClose,
}: {
  deal: Deal;
  company: Company | null;
  onClose: () => void;
}) {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [c] = await Promise.all([getPublishedCourses()]);
        setCourses(c);
        if (deal.company_id) {
          const s = await getStudentsByCompany(deal.company_id);
          setStudents(s);
        }
      } catch { toast.error('Error al cargar datos'); }
      finally { setLoading(false); }
    }
    load();
  }, [deal.company_id]);

  useEffect(() => {
    if (!selectedCourse) { setEnrolledIds([]); return; }
    getEnrolledUserIds(selectedCourse).then(setEnrolledIds).catch(() => {});
  }, [selectedCourse]);

  const toggleStudent = (id: string) =>
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );

  const handleEnroll = async () => {
    if (!selectedCourse || selectedStudents.length === 0) return;
    setEnrolling(true);
    try {
      const count = await enrollStudentsInCourse(selectedStudents, selectedCourse);
      const courseName = courses.find(c => c.id === selectedCourse)?.title ?? 'el curso';
      toast.success(`${count} alumno${count !== 1 ? 's' : ''} matriculado${count !== 1 ? 's' : ''} en "${courseName}" en el Aula Virtual`);
      onClose();
    } catch { toast.error('Error al matricular alumnos'); }
    finally { setEnrolling(false); }
  };

  const availableStudents = students.filter(s => !enrolledIds.includes(s.id));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.45)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#0D1A4A]">Matricular alumnos</h3>
            {company && <p className="text-xs text-[#7A8AB0] mt-0.5">{company.name}</p>}
          </div>
          <button onClick={onClose}><X className="h-5 w-5 text-[#7A8AB0]" /></button>
        </div>

        {loading ? (
          <div className="py-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-[#7A8AB0]" /></div>
        ) : (
          <div className="space-y-4 overflow-y-auto flex-1">
            {/* Course selector */}
            <div>
              <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Curso *</label>
              {courses.length === 0 ? (
                <p className="mt-1 text-sm text-[#7A8AB0]">No hay cursos publicados disponibles.</p>
              ) : (
                <select
                  className="mt-1 w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C]"
                  style={{ borderColor: C.border }}
                  value={selectedCourse}
                  onChange={e => { setSelectedCourse(e.target.value); setSelectedStudents([]); }}
                >
                  <option value="">Seleccionar curso…</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              )}
            </div>

            {/* Students */}
            {selectedCourse && (
              <div>
                <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">
                  Alumnos de la empresa {availableStudents.length < students.length && `(${students.length - availableStudents.length} ya matriculados)`}
                </label>
                {students.length === 0 ? (
                  <p className="mt-2 text-sm text-[#7A8AB0]">Esta empresa no tiene alumnos registrados con rol "student".</p>
                ) : availableStudents.length === 0 ? (
                  <p className="mt-2 text-sm text-emerald-600 font-medium">Todos los alumnos ya están matriculados en este curso.</p>
                ) : (
                  <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
                    <label className="flex items-center gap-2 text-xs text-[#7A8AB0] mb-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedStudents.length === availableStudents.length && availableStudents.length > 0}
                        onChange={e => setSelectedStudents(e.target.checked ? availableStudents.map(s => s.id) : [])}
                      />
                      Seleccionar todos
                    </label>
                    {availableStudents.map(s => (
                      <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer p-2 rounded-lg hover:bg-[#EBF0FF] transition-colors">
                        <input
                          type="checkbox"
                          checked={selectedStudents.includes(s.id)}
                          onChange={() => toggleStudent(s.id)}
                        />
                        <span className="font-medium text-[#0D1A4A]">{s.full_name}</span>
                        <span className="text-[#7A8AB0] text-xs ml-auto">{s.email}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-2 justify-end pt-1 border-t" style={{ borderColor: C.border }}>
          <button onClick={onClose} className="text-sm px-3 py-1.5 rounded-lg border text-[#7A8AB0]" style={{ borderColor: C.border }}>Cancelar</button>
          <button
            onClick={handleEnroll}
            disabled={enrolling || !selectedCourse || selectedStudents.length === 0}
            className="flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-lg text-white font-semibold disabled:opacity-50"
            style={{ background: C.primary }}
          >
            {enrolling ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <GraduationCap className="h-3.5 w-3.5" />}
            Matricular {selectedStudents.length > 0 ? `(${selectedStudents.length})` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Deal Detail ─────────────────────────────────────────────────────────────

function DealDetail({
  deal, company, onBack, onUpdated,
}: { deal: Deal; company: Company | null; onBack: () => void; onUpdated: () => void }) {
  const [runs, setRuns] = useState<ProcessRun[]>([]);
  const [templates, setTemplates] = useState<ProcessTemplate[]>([]);
  const [loadingRuns, setLoadingRuns] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTemplate, setNewTemplate] = useState('');
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editStatus, setEditStatus] = useState(deal.status);
  const [editValue, setEditValue] = useState(String(deal.value));
  const [showEnroll, setShowEnroll] = useState(false);

  const loadRuns = useCallback(async () => {
    setLoadingRuns(true);
    const [r, t] = await Promise.all([getRunsByDeal(deal.id), getTemplates()]);
    setRuns(r); setTemplates(t);
    setLoadingRuns(false);
  }, [deal.id]);

  useEffect(() => { loadRuns(); }, [loadRuns]);

  const handleCreateRun = async () => {
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      await createRun(newTitle.trim(), newTemplate || null, deal.id);
      toast.success('Proceso iniciado y vinculado al deal');
      setCreating(false); setNewTitle(''); setNewTemplate('');
      loadRuns();
    } catch { toast.error('Error al crear proceso'); }
    finally { setSaving(false); }
  };

  const handleSaveEdit = async () => {
    try {
      await updateDeal(deal.id, { status: editStatus, value: Number(editValue) });
      toast.success('Deal actualizado');
      setEditing(false);
      onUpdated();
    } catch { toast.error('Error al actualizar'); }
  };

  const runStatusIcon = (s: ProcessRun['status']) =>
    s === 'completed' ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
    : s === 'cancelled' ? <AlertCircle className="h-3.5 w-3.5 text-red-400" />
    : <Clock className="h-3.5 w-3.5 text-amber-500" />;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-lg border text-[#7A8AB0] hover:text-[#1E2E8C] hover:bg-[#EBF0FF] transition-colors" style={{ borderColor: C.border }}>
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-[#0D1A4A] truncate">{deal.title}</h2>
          {company && <p className="text-sm text-[#7A8AB0]">{company.name}</p>}
        </div>
        {(deal.status === 'ejecucion' || deal.status === 'contrato') && deal.company_id && (
          <button
            onClick={() => setShowEnroll(true)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold text-white"
            style={{ background: '#16A34A' }}
          >
            <GraduationCap className="h-3.5 w-3.5" /> Matricular alumnos
          </button>
        )}
        <button onClick={() => setEditing(!editing)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border font-medium" style={{ borderColor: C.border, color: C.muted }}>
          <Pencil className="h-3.5 w-3.5" /> Editar
        </button>
      </div>

      {showEnroll && (
        <EnrollModal deal={deal} company={company} onClose={() => setShowEnroll(false)} />
      )}

      {/* Info card */}
      <div className="rounded-xl border bg-white p-5" style={{ borderColor: C.border }}>
        {editing ? (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Estado</label>
              <select
                className="mt-1 w-full text-sm border rounded-lg px-3 py-2 outline-none"
                style={{ borderColor: C.border }}
                value={editStatus}
                onChange={e => setEditStatus(e.target.value)}
              >
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Valor ($)</label>
              <input
                type="number"
                className="mt-1 w-full text-sm border rounded-lg px-3 py-2 outline-none"
                style={{ borderColor: C.border }}
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
              />
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <button onClick={() => setEditing(false)} className="text-xs px-3 py-1.5 rounded-lg border" style={{ borderColor: C.border, color: C.muted }}>Cancelar</button>
              <button onClick={handleSaveEdit} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg text-white font-semibold" style={{ background: C.primary }}>
                <Save className="h-3 w-3" /> Guardar
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide mb-1">Estado</p>
              {statusBadge(deal.status)}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide mb-1">Valor</p>
              <p className="text-sm font-bold text-[#0D1A4A]">${Number(deal.value).toLocaleString('es-CL')}</p>
            </div>
            {deal.expected_close_date && (
              <div>
                <p className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide mb-1">Cierre estimado</p>
                <p className="text-sm text-[#0D1A4A]">{new Date(deal.expected_close_date).toLocaleDateString('es-CL')}</p>
              </div>
            )}
            <div>
              <p className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide mb-1">Empresa</p>
              <p className="text-sm text-[#0D1A4A]">{company?.name ?? '—'}</p>
            </div>
          </div>
        )}
        {deal.description && !editing && (
          <p className="mt-3 text-sm text-[#7A8AB0] border-t pt-3" style={{ borderColor: C.border }}>{deal.description}</p>
        )}
      </div>

      {/* Procesos vinculados */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookMarked className="h-4 w-4" style={{ color: C.primary }} />
            <h3 className="text-sm font-bold text-[#0D1A4A]">Procesos de capacitación</h3>
          </div>
          <button
            onClick={() => { setCreating(true); setNewTitle(deal.title); }}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg text-white"
            style={{ background: C.primary }}
          >
            <Plus className="h-3.5 w-3.5" /> Iniciar proceso
          </button>
        </div>

        {creating && (
          <div className="rounded-xl border bg-white p-4 mb-3 space-y-3" style={{ borderColor: C.border }}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#0D1A4A]">Nuevo proceso</span>
              <button onClick={() => setCreating(false)}><X className="h-4 w-4 text-[#7A8AB0]" /></button>
            </div>
            <input
              className="w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C]"
              style={{ borderColor: C.border }}
              placeholder="Nombre del proceso"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              autoFocus
            />
            <select
              className="w-full text-sm border rounded-lg px-3 py-2 outline-none"
              style={{ borderColor: C.border }}
              value={newTemplate}
              onChange={e => setNewTemplate(e.target.value)}
            >
              <option value="">Sin plantilla (pasos manuales)</option>
              {templates.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setCreating(false)} className="text-sm px-3 py-1.5 rounded-lg border text-[#7A8AB0]" style={{ borderColor: C.border }}>Cancelar</button>
              <button onClick={handleCreateRun} disabled={saving || !newTitle.trim()} className="flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-lg text-white font-semibold disabled:opacity-50" style={{ background: C.primary }}>
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Iniciar
              </button>
            </div>
          </div>
        )}

        {loadingRuns ? (
          <div className="p-6 text-center"><Loader2 className="h-4 w-4 animate-spin mx-auto text-[#7A8AB0]" /></div>
        ) : runs.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center" style={{ borderColor: C.border }}>
            <ListChecks className="h-8 w-8 mx-auto mb-2 text-[#C8D3EE]" />
            <p className="text-sm text-[#7A8AB0]">Sin procesos vinculados aún</p>
            <p className="text-xs text-[#C8D3EE] mt-1">Inicia un proceso para hacer seguimiento de este curso</p>
          </div>
        ) : (
          <div className="space-y-2">
            {runs.map(run => (
              <Link key={run.id} href={`/crm/bitacora?run=${run.id}`}>
                <div className="rounded-xl border bg-white p-4 hover:shadow-md transition-all cursor-pointer flex items-center gap-4" style={{ borderColor: C.border }}>
                  <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: C.lightBg }}>
                    {runStatusIcon(run.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#0D1A4A] truncate">{run.title}</p>
                    <p className="text-xs text-[#7A8AB0] mt-0.5">
                      {(run.template as ProcessTemplate | null)?.title ?? 'Sin plantilla'} · {new Date(run.created_at).toLocaleDateString('es-CL')}
                    </p>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${run.status === 'active' ? 'bg-emerald-50 text-emerald-600' : run.status === 'completed' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-500'}`}>
                    {run.status === 'active' ? 'Activo' : run.status === 'completed' ? 'Completado' : 'Cancelado'}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#C8D3EE] shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Deal List ────────────────────────────────────────────────────────────────

function DealCard({ deal, company, onClick }: { deal: Deal; company: Company | null; onClick: () => void }) {
  return (
    <div onClick={onClick} className="rounded-xl border bg-white p-4 hover:shadow-md transition-all cursor-pointer" style={{ borderColor: C.border }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: C.lightBg }}>
            <Building2 className="h-4 w-4" style={{ color: C.primary }} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#0D1A4A] truncate">{deal.title}</p>
            <p className="text-xs text-[#7A8AB0]">{company?.name ?? '—'}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          {statusBadge(deal.status)}
          <span className="text-xs font-bold text-[#0D1A4A]">${Number(deal.value).toLocaleString('es-CL')}</span>
        </div>
      </div>
      {deal.expected_close_date && (
        <div className="mt-2.5 flex items-center gap-1 text-xs" style={{ color: C.muted }}>
          <Calendar className="h-3 w-3" />
          <span>Cierre: {new Date(deal.expected_close_date).toLocaleDateString('es-CL')}</span>
        </div>
      )}
    </div>
  );
}

// ─── Create Deal Form ─────────────────────────────────────────────────────────

function CreateDealModal({ companies, onClose, onCreated }: { companies: Company[]; onClose: () => void; onCreated: () => void }) {
  const [title, setTitle] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [value, setValue] = useState('');
  const [status, setStatus] = useState('negociacion');
  const [closeDate, setCloseDate] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await createDeal({
        title: title.trim(),
        company_id: companyId || null,
        value: Number(value) || 0,
        status,
        description: description || null,
        expected_close_date: closeDate || null,
        closed_at: null,
        assigned_to: user?.id ?? null,
        created_by: user?.id ?? null,
      });
      toast.success('Deal creado');
      onCreated();
      onClose();
    } catch { toast.error('Error al crear deal'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.4)' }}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0D1A4A]">Nueva oportunidad</h3>
          <button onClick={onClose}><X className="h-5 w-5 text-[#7A8AB0]" /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Nombre del curso / deal *</label>
            <input className="mt-1 w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C]" style={{ borderColor: C.border }} value={title} onChange={e => setTitle(e.target.value)} placeholder="ej: Capacitación Excel — Minera El Teniente" autoFocus />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Empresa</label>
            <select className="mt-1 w-full text-sm border rounded-lg px-3 py-2 outline-none" style={{ borderColor: C.border }} value={companyId} onChange={e => setCompanyId(e.target.value)}>
              <option value="">Sin empresa</option>
              {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Valor ($)</label>
              <input type="number" className="mt-1 w-full text-sm border rounded-lg px-3 py-2 outline-none" style={{ borderColor: C.border }} value={value} onChange={e => setValue(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Estado</label>
              <select className="mt-1 w-full text-sm border rounded-lg px-3 py-2 outline-none" style={{ borderColor: C.border }} value={status} onChange={e => setStatus(e.target.value)}>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Fecha de cierre estimada</label>
            <input type="date" className="mt-1 w-full text-sm border rounded-lg px-3 py-2 outline-none" style={{ borderColor: C.border }} value={closeDate} onChange={e => setCloseDate(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Notas</label>
            <textarea className="mt-1 w-full text-sm border rounded-lg px-3 py-2 outline-none resize-none" style={{ borderColor: C.border }} rows={2} value={description} onChange={e => setDescription(e.target.value)} placeholder="Detalles del curso, requerimientos especiales..." />
          </div>
        </div>
        <div className="flex gap-2 justify-end pt-1">
          <button onClick={onClose} className="text-sm px-3 py-1.5 rounded-lg border text-[#7A8AB0]" style={{ borderColor: C.border }}>Cancelar</button>
          <button onClick={handleSave} disabled={saving || !title.trim()} className="flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-lg text-white font-semibold disabled:opacity-50" style={{ background: C.primary }}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Crear deal
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Deal | null>(null);
  const [creating, setCreating] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const [d, c] = await Promise.all([getAllDeals(), getAllCompanies()]);
    setDeals(d); setCompanies(c);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const getCompany = (id: string | null) => companies.find(c => c.id === id) ?? null;

  const filtered = filterStatus ? deals.filter(d => d.status === filterStatus) : deals;

  if (selected) {
    return (
      <div className="min-h-screen" style={{ background: C.bg }}>
        <div className="border-b bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-10" style={{ borderColor: C.border }}>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ background: C.lightBg }}>
              <Building2 className="h-4 w-4" style={{ color: C.primary }} />
            </div>
            <div>
              <div className="text-sm font-bold text-[#0D1A4A]">OPORTUNIDADES</div>
              <div className="text-xs" style={{ color: C.accent }}>Gestión comercial</div>
            </div>
          </div>
          <Link href="/crm" className="flex items-center gap-1.5 text-sm text-[#7A8AB0] hover:text-[#1E2E8C] transition-colors">
            <ArrowLeft className="h-4 w-4" /> Volver al CRM
          </Link>
        </div>
        <div className="max-w-3xl mx-auto px-4 py-6">
          <DealDetail
            deal={selected}
            company={getCompany(selected.company_id)}
            onBack={() => setSelected(null)}
            onUpdated={() => { load(); }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: C.bg }}>
      {creating && <CreateDealModal companies={companies} onClose={() => setCreating(false)} onCreated={load} />}

      {/* Topbar */}
      <div className="border-b bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-10" style={{ borderColor: C.border }}>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ background: C.lightBg }}>
            <Building2 className="h-4 w-4" style={{ color: C.primary }} />
          </div>
          <div>
            <div className="text-sm font-bold text-[#0D1A4A]">OPORTUNIDADES</div>
            <div className="text-xs" style={{ color: C.accent }}>Gestión comercial</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCreating(true)}
            className="flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg text-white"
            style={{ background: C.primary }}
          >
            <Plus className="h-4 w-4" /> Nuevo deal
          </button>
          <Link href="/crm" className="flex items-center gap-1.5 text-sm text-[#7A8AB0] hover:text-[#1E2E8C] transition-colors">
            <ArrowLeft className="h-4 w-4" /> Volver al CRM
          </Link>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STATUS_OPTIONS.map(s => {
            const count = deals.filter(d => d.status === s).length;
            const val = deals.filter(d => d.status === s).reduce((sum, d) => sum + Number(d.value), 0);
            const c = STATUS_COLORS[s];
            return (
              <button
                key={s}
                onClick={() => setFilterStatus(filterStatus === s ? '' : s)}
                className="rounded-xl border p-3 text-left transition-all hover:shadow-md"
                style={{ background: filterStatus === s ? c.bg : C.white, borderColor: filterStatus === s ? c.color + '50' : C.border }}
              >
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: filterStatus === s ? c.color : C.muted }}>{STATUS_LABELS[s]}</p>
                <p className="text-xl font-bold mt-1" style={{ color: C.text }}>{count}</p>
                <p className="text-xs mt-0.5" style={{ color: C.muted }}>${val.toLocaleString('es-CL')}</p>
              </button>
            );
          })}
        </div>

        {/* Filter indicator */}
        {filterStatus && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#7A8AB0]">Filtrando: <strong className="text-[#0D1A4A]">{STATUS_LABELS[filterStatus]}</strong></span>
            <button onClick={() => setFilterStatus('')} className="text-xs text-red-400 hover:text-red-600">✕ limpiar</button>
          </div>
        )}

        {/* Deal list */}
        {loading ? (
          <div className="p-12 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-[#7A8AB0]" /></div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed p-12 text-center" style={{ borderColor: C.border }}>
            <DollarSign className="h-10 w-10 mx-auto mb-3 text-[#C8D3EE]" />
            <p className="text-sm font-medium text-[#7A8AB0]">No hay oportunidades{filterStatus ? ' con ese estado' : ''}</p>
            <button onClick={() => setCreating(true)} className="mt-3 text-sm font-semibold text-[#1E2E8C] hover:underline">+ Crear primera oportunidad</button>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(deal => (
              <DealCard key={deal.id} deal={deal} company={getCompany(deal.company_id)} onClick={() => setSelected(deal)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
