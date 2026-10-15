'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth-store';
import {
  getTemplates, createTemplate, addStep, deleteStep,
  getRuns, getRunDetail, createRun, updateRunStatus, updateRunStep, addRunStep,
  addEntry, deleteEntry, getCRMProfiles,
  type ProcessTemplate, type ProcessStep, type ProcessRun,
  type ProcessRunStep, type BitacoraEntry,
} from '@/lib/supabase/bitacora';
import {
  BookOpen, ListChecks, FileText, Plus, ChevronRight, ChevronDown,
  CheckCircle2, Circle, Clock, AlertCircle, Trash2, X, Save,
  User, Calendar, Tag, MessageSquare, Loader2, ArrowLeft,
  ClipboardList, Pencil, MoreHorizontal, BookMarked,
} from 'lucide-react';
import { toast } from 'sonner';

// ─── Colores del CRM ──────────────────────────────────────────────────────────
const C = {
  primary: '#1E2E8C',
  accent: '#FF8C42',
  bg: '#F8F7FF',
  white: '#fff',
  border: '#C8D3EE',
  text: '#0D1A4A',
  muted: '#7A8AB0',
  lightBg: '#EBF0FF',
};

const CATEGORIES: { key: BitacoraEntry['category']; label: string; color: string; bg: string }[] = [
  { key: 'general',       label: 'General',       color: '#6B7280', bg: '#F3F4F6' },
  { key: 'gestion',       label: 'Gestión',       color: '#1E2E8C', bg: '#EBF0FF' },
  { key: 'incidencia',    label: 'Incidencia',    color: '#DC2626', bg: '#FEF2F2' },
  { key: 'comunicacion',  label: 'Comunicación',  color: '#059669', bg: '#ECFDF5' },
];

const STEP_STATUS: { key: ProcessRunStep['status']; label: string; icon: React.ReactNode; color: string }[] = [
  { key: 'pending',     label: 'Pendiente',    icon: <Circle className="h-4 w-4" />,        color: '#9CA3AF' },
  { key: 'in_progress', label: 'En progreso',  icon: <Clock className="h-4 w-4" />,         color: '#F59E0B' },
  { key: 'completed',   label: 'Completado',   icon: <CheckCircle2 className="h-4 w-4" />,  color: '#10B981' },
];

const TEMPLATE_CATEGORIES = ['Curso SENCE', 'Evento Corporativo', 'Capacitación Interna', 'Proceso Administrativo', 'Otro'];

function statusColor(s: ProcessRunStep['status']) {
  return STEP_STATUS.find(x => x.key === s)?.color ?? '#9CA3AF';
}
function statusLabel(s: ProcessRunStep['status']) {
  return STEP_STATUS.find(x => x.key === s)?.label ?? s;
}
function catInfo(c: BitacoraEntry['category']) {
  return CATEGORIES.find(x => x.key === c) ?? CATEGORIES[0];
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleString('es-CL', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ─── TAB 1: Plantillas ────────────────────────────────────────────────────────

function TemplatesTab() {
  const [templates, setTemplates] = useState<ProcessTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCat, setNewCat] = useState(TEMPLATE_CATEGORIES[0]);
  const [saving, setSaving] = useState(false);
  const [addingStep, setAddingStep] = useState<string | null>(null);
  const [stepTitle, setStepTitle] = useState('');
  const [stepDays, setStepDays] = useState('');
  const [stepRole, setStepRole] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try { setTemplates(await getTemplates()); } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      await createTemplate(newTitle.trim(), newDesc.trim(), newCat);
      toast.success('Plantilla creada');
      setCreating(false); setNewTitle(''); setNewDesc(''); setNewCat(TEMPLATE_CATEGORIES[0]);
      load();
    } catch { toast.error('Error al crear plantilla'); }
    finally { setSaving(false); }
  };

  const handleAddStep = async (templateId: string, steps: ProcessStep[]) => {
    if (!stepTitle.trim()) return;
    setSaving(true);
    try {
      await addStep(templateId, {
        title: stepTitle.trim(),
        description: undefined,
        order_index: steps.length + 1,
        default_assignee_role: stepRole || undefined,
        estimated_days: stepDays ? parseInt(stepDays) : undefined,
      });
      toast.success('Paso agregado');
      setAddingStep(null); setStepTitle(''); setStepDays(''); setStepRole('');
      load();
    } catch { toast.error('Error al agregar paso'); }
    finally { setSaving(false); }
  };

  const handleDeleteStep = async (stepId: string) => {
    try { await deleteStep(stepId); toast.success('Paso eliminado'); load(); }
    catch { toast.error('Error al eliminar paso'); }
  };

  if (loading) return <div className="p-8 text-center text-sm text-[#7A8AB0]"><Loader2 className="h-5 w-5 animate-spin mx-auto" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#0D1A4A]">Plantillas de Proceso</h2>
          <p className="text-sm text-[#7A8AB0]">Define los pasos estándar para cada tipo de evento o capacitación</p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg text-white transition-colors"
          style={{ background: C.primary }}
        >
          <Plus className="h-4 w-4" /> Nueva Plantilla
        </button>
      </div>

      {creating && (
        <div className="rounded-xl border p-5 bg-white space-y-3" style={{ borderColor: C.border }}>
          <div className="text-sm font-semibold text-[#0D1A4A]">Nueva plantilla</div>
          <input
            className="w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C]"
            style={{ borderColor: C.border }}
            placeholder="Nombre de la plantilla"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
          />
          <textarea
            className="w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C] resize-none"
            style={{ borderColor: C.border }}
            placeholder="Descripción (opcional)"
            rows={2}
            value={newDesc}
            onChange={e => setNewDesc(e.target.value)}
          />
          <select
            className="w-full text-sm border rounded-lg px-3 py-2 outline-none"
            style={{ borderColor: C.border }}
            value={newCat}
            onChange={e => setNewCat(e.target.value)}
          >
            {TEMPLATE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setCreating(false)} className="text-sm px-3 py-1.5 rounded-lg border text-[#7A8AB0]" style={{ borderColor: C.border }}>Cancelar</button>
            <button onClick={handleCreate} disabled={saving || !newTitle.trim()} className="flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-lg text-white font-semibold disabled:opacity-50" style={{ background: C.primary }}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Guardar
            </button>
          </div>
        </div>
      )}

      {templates.length === 0 && !creating && (
        <div className="rounded-xl border border-dashed p-12 text-center" style={{ borderColor: C.border }}>
          <ClipboardList className="h-10 w-10 mx-auto mb-3 text-[#C8D3EE]" />
          <p className="text-sm font-medium text-[#7A8AB0]">No hay plantillas todavía</p>
          <p className="text-xs text-[#7A8AB0] mt-1">Crea una plantilla para estandarizar tus procesos</p>
        </div>
      )}

      {templates.map(t => {
        const isOpen = expanded === t.id;
        const steps = t.steps ?? [];
        return (
          <div key={t.id} className="rounded-xl border bg-white overflow-hidden" style={{ borderColor: C.border }}>
            <button
              className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-[#F8F7FF] transition-colors"
              onClick={() => setExpanded(isOpen ? null : t.id)}
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ background: C.lightBg }}>
                  <ClipboardList className="h-4.5 w-4.5 text-[#1E2E8C]" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#0D1A4A]">{t.title}</div>
                  <div className="text-xs text-[#7A8AB0] mt-0.5">{t.category} · {steps.length} paso{steps.length !== 1 ? 's' : ''}</div>
                </div>
              </div>
              {isOpen ? <ChevronDown className="h-4 w-4 text-[#7A8AB0]" /> : <ChevronRight className="h-4 w-4 text-[#7A8AB0]" />}
            </button>

            {isOpen && (
              <div className="border-t px-5 pb-4" style={{ borderColor: C.border }}>
                {t.description && <p className="text-xs text-[#7A8AB0] pt-3 pb-2">{t.description}</p>}

                <div className="space-y-2 mt-3">
                  {steps.sort((a, b) => a.order_index - b.order_index).map((s, idx) => (
                    <div key={s.id} className="flex items-start gap-3 p-3 rounded-lg" style={{ background: C.bg }}>
                      <span className="text-xs font-bold text-[#7A8AB0] w-5 shrink-0 mt-0.5">{idx + 1}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-[#0D1A4A]">{s.title}</div>
                        <div className="flex items-center gap-3 mt-0.5 text-xs text-[#7A8AB0]">
                          {s.default_assignee_role && <span className="flex items-center gap-1"><User className="h-3 w-3" />{s.default_assignee_role}</span>}
                          {s.estimated_days && <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{s.estimated_days} días</span>}
                        </div>
                      </div>
                      <button onClick={() => handleDeleteStep(s.id)} className="p-1 rounded hover:bg-red-50 text-[#C8D3EE] hover:text-red-400 transition-colors shrink-0">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {addingStep === t.id ? (
                  <div className="mt-3 p-3 rounded-lg border space-y-2" style={{ borderColor: C.border }}>
                    <input
                      className="w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C]"
                      style={{ borderColor: C.border }}
                      placeholder="Título del paso"
                      value={stepTitle}
                      onChange={e => setStepTitle(e.target.value)}
                      autoFocus
                    />
                    <div className="flex gap-2">
                      <input
                        className="flex-1 text-sm border rounded-lg px-3 py-2 outline-none"
                        style={{ borderColor: C.border }}
                        placeholder="Rol responsable (ej: ejecutivo)"
                        value={stepRole}
                        onChange={e => setStepRole(e.target.value)}
                      />
                      <input
                        className="w-24 text-sm border rounded-lg px-3 py-2 outline-none"
                        style={{ borderColor: C.border }}
                        placeholder="Días"
                        type="number"
                        value={stepDays}
                        onChange={e => setStepDays(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => { setAddingStep(null); setStepTitle(''); setStepDays(''); setStepRole(''); }} className="text-xs px-3 py-1.5 rounded-lg border text-[#7A8AB0]" style={{ borderColor: C.border }}>Cancelar</button>
                      <button onClick={() => handleAddStep(t.id, steps)} disabled={saving || !stepTitle.trim()} className="text-xs px-3 py-1.5 rounded-lg text-white font-semibold disabled:opacity-50" style={{ background: C.primary }}>
                        Agregar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setAddingStep(t.id)}
                    className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#1E2E8C] hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" /> Agregar paso
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── TAB 2: Ejecuciones ───────────────────────────────────────────────────────

function RunDetail({ runId, onBack }: { runId: string; onBack: () => void }) {
  const [run, setRun] = useState<ProcessRun | null>(null);
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState<{ id: string; full_name: string | null; email: string; role: string }[]>([]);
  const [entryBody, setEntryBody] = useState('');
  const [entryCat, setEntryCat] = useState<BitacoraEntry['category']>('general');
  const [savingEntry, setSavingEntry] = useState(false);
  const [addingStep, setAddingStep] = useState(false);
  const [newStepTitle, setNewStepTitle] = useState('');

  const load = useCallback(async () => {
    const [detail, profs] = await Promise.all([getRunDetail(runId), getCRMProfiles()]);
    setRun(detail);
    setProfiles(profs);
    setLoading(false);
  }, [runId]);

  useEffect(() => { load(); }, [load]);

  const handleStepStatus = async (stepId: string, status: ProcessRunStep['status']) => {
    await updateRunStep(stepId, { status });
    load();
  };

  const handleAssign = async (stepId: string, userId: string) => {
    await updateRunStep(stepId, { assigned_to: userId || null });
    load();
  };

  const handleAddEntry = async () => {
    if (!entryBody.trim()) return;
    setSavingEntry(true);
    try {
      await addEntry(runId, entryBody.trim(), entryCat);
      setEntryBody('');
      toast.success('Entrada registrada');
      load();
    } catch { toast.error('Error al guardar entrada'); }
    finally { setSavingEntry(false); }
  };

  const handleDeleteEntry = async (id: string) => {
    await deleteEntry(id);
    toast.success('Entrada eliminada');
    load();
  };

  const handleAddStep = async () => {
    if (!newStepTitle.trim() || !run) return;
    await addRunStep(runId, newStepTitle.trim(), (run.steps?.length ?? 0) + 1);
    setNewStepTitle(''); setAddingStep(false);
    load();
  };

  const handleFinishRun = async () => {
    await updateRunStatus(runId, 'completed');
    toast.success('Proceso marcado como completado');
    onBack();
  };

  if (loading) return <div className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-[#7A8AB0]" /></div>;
  if (!run) return <div className="p-8 text-center text-sm text-[#7A8AB0]">Proceso no encontrado</div>;

  const steps = run.steps ?? [];
  const entries = run.entries ?? [];
  const completed = steps.filter(s => s.status === 'completed').length;
  const progress = steps.length > 0 ? Math.round((completed / steps.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-lg border text-[#7A8AB0] hover:text-[#1E2E8C] hover:bg-[#EBF0FF] transition-colors" style={{ borderColor: C.border }}>
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-[#0D1A4A]">{run.title}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              {run.template && <span className="text-xs text-[#7A8AB0]">{(run.template as ProcessTemplate).category}</span>}
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${run.status === 'active' ? 'bg-emerald-50 text-emerald-600' : run.status === 'completed' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-500'}`}>
                {run.status === 'active' ? 'Activo' : run.status === 'completed' ? 'Completado' : 'Cancelado'}
              </span>
            </div>
          </div>
        </div>
        {run.status === 'active' && (
          <button onClick={handleFinishRun} className="text-sm font-semibold px-4 py-2 rounded-lg text-white" style={{ background: '#10B981' }}>
            Marcar completado
          </button>
        )}
      </div>

      {/* Progreso */}
      {steps.length > 0 && (
        <div className="rounded-xl border bg-white p-4" style={{ borderColor: C.border }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Progreso</span>
            <span className="text-sm font-bold text-[#0D1A4A]">{completed}/{steps.length} pasos</span>
          </div>
          <div className="h-2 rounded-full bg-[#EBF0FF] overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #1E2E8C, #FF8C42)' }} />
          </div>
          <div className="text-right text-xs text-[#7A8AB0] mt-1">{progress}%</div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pasos */}
        <div className="rounded-xl border bg-white" style={{ borderColor: C.border }}>
          <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: C.border }}>
            <h3 className="text-sm font-semibold text-[#0D1A4A] flex items-center gap-2"><ListChecks className="h-4 w-4 text-[#1E2E8C]" />Pasos del proceso</h3>
          </div>
          <div className="divide-y" style={{ borderColor: C.border }}>
            {steps.map((step, idx) => (
              <div key={step.id} className="px-5 py-3 space-y-2">
                <div className="flex items-start gap-3">
                  <span className="text-xs font-bold text-[#C8D3EE] w-5 shrink-0 mt-1">{idx + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[#0D1A4A]">{step.title}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ color: statusColor(step.status), background: `${statusColor(step.status)}18` }}>
                        {statusLabel(step.status)}
                      </span>
                    </div>
                    {step.due_date && <div className="text-xs text-[#7A8AB0] mt-0.5 flex items-center gap-1"><Calendar className="h-3 w-3" />{formatShortDate(step.due_date)}</div>}
                  </div>
                </div>
                <div className="flex items-center gap-2 pl-8">
                  {/* Status buttons */}
                  <div className="flex gap-1">
                    {STEP_STATUS.map(s => (
                      <button
                        key={s.key}
                        onClick={() => handleStepStatus(step.id, s.key)}
                        className="text-[10px] px-2 py-1 rounded-md font-medium transition-colors border"
                        style={step.status === s.key
                          ? { background: `${s.color}18`, color: s.color, borderColor: `${s.color}40` }
                          : { background: 'transparent', color: '#9CA3AF', borderColor: '#E5E7EB' }}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  {/* Assignee */}
                  <select
                    className="text-xs border rounded-md px-2 py-1 outline-none ml-auto"
                    style={{ borderColor: C.border }}
                    value={step.assigned_to ?? ''}
                    onChange={e => handleAssign(step.id, e.target.value)}
                  >
                    <option value="">Sin asignar</option>
                    {profiles.map(p => (
                      <option key={p.id} value={p.id}>{p.full_name || p.email}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
          <div className="px-5 py-3 border-t" style={{ borderColor: C.border }}>
            {addingStep ? (
              <div className="flex gap-2">
                <input
                  className="flex-1 text-sm border rounded-lg px-3 py-1.5 outline-none"
                  style={{ borderColor: C.border }}
                  placeholder="Título del paso"
                  value={newStepTitle}
                  onChange={e => setNewStepTitle(e.target.value)}
                  autoFocus
                  onKeyDown={e => { if (e.key === 'Enter') handleAddStep(); if (e.key === 'Escape') setAddingStep(false); }}
                />
                <button onClick={handleAddStep} className="text-xs px-3 py-1.5 rounded-lg text-white font-semibold" style={{ background: C.primary }}>Agregar</button>
                <button onClick={() => { setAddingStep(false); setNewStepTitle(''); }} className="text-xs px-2 py-1.5 rounded-lg border text-[#7A8AB0]" style={{ borderColor: C.border }}>✕</button>
              </div>
            ) : (
              <button onClick={() => setAddingStep(true)} className="flex items-center gap-1.5 text-xs font-medium text-[#1E2E8C] hover:underline">
                <Plus className="h-3.5 w-3.5" /> Agregar paso
              </button>
            )}
          </div>
        </div>

        {/* Bitácora */}
        <div className="rounded-xl border bg-white flex flex-col" style={{ borderColor: C.border }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: C.border }}>
            <h3 className="text-sm font-semibold text-[#0D1A4A] flex items-center gap-2"><BookMarked className="h-4 w-4 text-[#1E2E8C]" />Bitácora</h3>
          </div>

          {/* Nueva entrada */}
          <div className="px-5 py-4 border-b" style={{ borderColor: C.border }}>
            <textarea
              className="w-full text-sm border rounded-lg px-3 py-2.5 outline-none focus:border-[#1E2E8C] resize-none"
              style={{ borderColor: C.border }}
              placeholder="Registra una nota, decisión o incidencia..."
              rows={3}
              value={entryBody}
              onChange={e => setEntryBody(e.target.value)}
            />
            <div className="flex items-center gap-2 mt-2">
              <div className="flex gap-1 flex-wrap">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.key}
                    onClick={() => setEntryCat(cat.key)}
                    className="text-[10px] px-2 py-0.5 rounded-full font-medium border transition-colors"
                    style={entryCat === cat.key
                      ? { background: cat.bg, color: cat.color, borderColor: cat.color }
                      : { background: 'transparent', color: '#9CA3AF', borderColor: '#E5E7EB' }}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <button
                onClick={handleAddEntry}
                disabled={savingEntry || !entryBody.trim()}
                className="ml-auto text-xs font-semibold px-3 py-1.5 rounded-lg text-white disabled:opacity-50 flex items-center gap-1.5"
                style={{ background: C.primary }}
              >
                {savingEntry ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Guardar
              </button>
            </div>
          </div>

          {/* Entradas */}
          <div className="flex-1 overflow-y-auto max-h-96 divide-y" style={{ borderColor: C.border }}>
            {entries.length === 0 && (
              <div className="p-6 text-center text-xs text-[#C8D3EE]">
                <MessageSquare className="h-7 w-7 mx-auto mb-2" />
                Sin entradas todavía
              </div>
            )}
            {entries.map(e => {
              const cat = catInfo(e.category);
              const author = e.author as { full_name: string | null; email: string } | null;
              return (
                <div key={e.id} className="px-5 py-3 group">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: cat.bg, color: cat.color }}>{cat.label}</span>
                      <span className="text-[11px] text-[#7A8AB0]">{author?.full_name || author?.email || 'Sistema'}</span>
                      <span className="text-[11px] text-[#C8D3EE]">{formatDate(e.created_at)}</span>
                    </div>
                    <button onClick={() => handleDeleteEntry(e.id)} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-[#C8D3EE] hover:text-red-400 transition-all shrink-0">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-sm text-[#0D1A4A] mt-1.5 leading-relaxed whitespace-pre-wrap">{e.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function RunsTab() {
  const [runs, setRuns] = useState<ProcessRun[]>([]);
  const [templates, setTemplates] = useState<ProcessTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRun, setSelectedRun] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTemplate, setNewTemplate] = useState('');
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('active');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r, t] = await Promise.all([getRuns(filterStatus || undefined), getTemplates()]);
      setRuns(r); setTemplates(t);
    } finally { setLoading(false); }
  }, [filterStatus]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setSaving(true);
    try {
      const run = await createRun(newTitle.trim(), newTemplate || null);
      toast.success('Proceso iniciado');
      setCreating(false); setNewTitle(''); setNewTemplate('');
      setSelectedRun(run.id);
      load();
    } catch { toast.error('Error al crear proceso'); }
    finally { setSaving(false); }
  };

  if (selectedRun) {
    return <RunDetail runId={selectedRun} onBack={() => { setSelectedRun(null); load(); }} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#0D1A4A]">Procesos en Ejecución</h2>
          <p className="text-sm text-[#7A8AB0]">Seguimiento de tareas y responsabilidades por evento</p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg text-white"
          style={{ background: C.primary }}
        >
          <Plus className="h-4 w-4" /> Iniciar Proceso
        </button>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        {[{ v: 'active', label: 'Activos' }, { v: 'completed', label: 'Completados' }, { v: '', label: 'Todos' }].map(f => (
          <button
            key={f.v}
            onClick={() => setFilterStatus(f.v)}
            className="text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors"
            style={filterStatus === f.v
              ? { background: C.lightBg, color: C.primary, borderColor: `${C.primary}40` }
              : { background: 'transparent', color: C.muted, borderColor: C.border }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {creating && (
        <div className="rounded-xl border p-5 bg-white space-y-3" style={{ borderColor: C.border }}>
          <div className="text-sm font-semibold text-[#0D1A4A]">Nuevo proceso</div>
          <input
            className="w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C]"
            style={{ borderColor: C.border }}
            placeholder="Nombre del proceso (ej: Curso Excel Empresa ABC)"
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
            <button onClick={handleCreate} disabled={saving || !newTitle.trim()} className="flex items-center gap-1.5 text-sm px-4 py-1.5 rounded-lg text-white font-semibold disabled:opacity-50" style={{ background: C.primary }}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Iniciar
            </button>
          </div>
        </div>
      )}

      {loading && <div className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-[#7A8AB0]" /></div>}

      {!loading && runs.length === 0 && (
        <div className="rounded-xl border border-dashed p-12 text-center" style={{ borderColor: C.border }}>
          <ListChecks className="h-10 w-10 mx-auto mb-3 text-[#C8D3EE]" />
          <p className="text-sm font-medium text-[#7A8AB0]">No hay procesos {filterStatus === 'active' ? 'activos' : filterStatus === 'completed' ? 'completados' : ''}</p>
        </div>
      )}

      <div className="space-y-3">
        {runs.map(run => {
          const steps = run.steps ?? [];
          const completed = steps.filter((s: ProcessRunStep) => s.status === 'completed').length;
          const progress = steps.length > 0 ? Math.round((completed / steps.length) * 100) : null;
          const template = run.template as ProcessTemplate | null;
          return (
            <button
              key={run.id}
              onClick={() => setSelectedRun(run.id)}
              className="w-full text-left rounded-xl border bg-white p-5 hover:border-[#1E2E8C] hover:shadow-sm transition-all group"
              style={{ borderColor: C.border }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: C.lightBg }}>
                    <ListChecks className="h-4.5 w-4.5 text-[#1E2E8C]" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#0D1A4A] group-hover:text-[#1E2E8C] transition-colors">{run.title}</div>
                    <div className="text-xs text-[#7A8AB0] mt-0.5 flex items-center gap-2">
                      {template && <span>{template.category || template.title}</span>}
                      <span>{formatShortDate(run.created_at)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${run.status === 'active' ? 'bg-emerald-50 text-emerald-600' : run.status === 'completed' ? 'bg-blue-50 text-blue-600' : 'bg-red-50 text-red-500'}`}>
                    {run.status === 'active' ? 'Activo' : run.status === 'completed' ? 'Completado' : 'Cancelado'}
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#C8D3EE] group-hover:text-[#1E2E8C] transition-colors" />
                </div>
              </div>
              {progress !== null && (
                <div className="mt-3 pl-12">
                  <div className="flex items-center justify-between text-xs text-[#7A8AB0] mb-1">
                    <span>{completed}/{steps.length} pasos</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EBF0FF] overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #1E2E8C, #FF8C42)' }} />
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── TAB 3: Bitácora Global ───────────────────────────────────────────────────

function GlobalBitacoraTab() {
  const [runs, setRuns] = useState<ProcessRun[]>([]);
  const [selectedRun, setSelectedRun] = useState<string>('');
  const [entries, setEntries] = useState<BitacoraEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('');
  const [entryBody, setEntryBody] = useState('');
  const [entryCat, setEntryCat] = useState<BitacoraEntry['category']>('general');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getRuns().then(setRuns);
  }, []);

  const loadEntries = useCallback(async (runId: string) => {
    if (!runId) { setEntries([]); return; }
    setLoading(true);
    try {
      const { getEntries } = await import('@/lib/supabase/bitacora');
      setEntries(await getEntries(runId));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadEntries(selectedRun); }, [selectedRun, loadEntries]);

  const handleAdd = async () => {
    if (!entryBody.trim() || !selectedRun) return;
    setSaving(true);
    try {
      await addEntry(selectedRun, entryBody.trim(), entryCat);
      setEntryBody('');
      toast.success('Entrada registrada');
      loadEntries(selectedRun);
    } catch { toast.error('Error al guardar'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    await deleteEntry(id);
    loadEntries(selectedRun);
  };

  const filtered = filterCat ? entries.filter(e => e.category === filterCat) : entries;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-[#0D1A4A]">Bitácora de Operaciones</h2>
        <p className="text-sm text-[#7A8AB0]">Registro cronológico de notas, gestiones e incidencias</p>
      </div>

      {/* Selector de proceso */}
      <div className="rounded-xl border bg-white p-4" style={{ borderColor: C.border }}>
        <label className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide mb-2 block">Proceso</label>
        <select
          className="w-full text-sm border rounded-lg px-3 py-2 outline-none"
          style={{ borderColor: C.border }}
          value={selectedRun}
          onChange={e => setSelectedRun(e.target.value)}
        >
          <option value="">Selecciona un proceso para registrar...</option>
          {runs.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
        </select>

        {selectedRun && (
          <div className="mt-3 space-y-2">
            <textarea
              className="w-full text-sm border rounded-lg px-3 py-2.5 outline-none focus:border-[#1E2E8C] resize-none"
              style={{ borderColor: C.border }}
              placeholder="Escribe tu nota aquí..."
              rows={3}
              value={entryBody}
              onChange={e => setEntryBody(e.target.value)}
            />
            <div className="flex items-center gap-2 flex-wrap">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.key}
                  onClick={() => setEntryCat(cat.key)}
                  className="text-[10px] px-2.5 py-1 rounded-full font-medium border transition-colors"
                  style={entryCat === cat.key
                    ? { background: cat.bg, color: cat.color, borderColor: cat.color }
                    : { background: 'transparent', color: '#9CA3AF', borderColor: '#E5E7EB' }}
                >
                  {cat.label}
                </button>
              ))}
              <button
                onClick={handleAdd}
                disabled={saving || !entryBody.trim()}
                className="ml-auto text-xs font-semibold px-4 py-1.5 rounded-lg text-white disabled:opacity-50 flex items-center gap-1.5"
                style={{ background: C.primary }}
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Registrar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filtros categoría */}
      {entries.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilterCat('')} className="text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors" style={filterCat === '' ? { background: C.lightBg, color: C.primary, borderColor: `${C.primary}40` } : { background: 'transparent', color: C.muted, borderColor: C.border }}>Todas</button>
          {CATEGORIES.map(cat => (
            <button key={cat.key} onClick={() => setFilterCat(cat.key)} className="text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors" style={filterCat === cat.key ? { background: cat.bg, color: cat.color, borderColor: cat.color } : { background: 'transparent', color: C.muted, borderColor: C.border }}>
              {cat.label}
            </button>
          ))}
        </div>
      )}

      {/* Lista */}
      {loading && <div className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-[#7A8AB0]" /></div>}

      {!loading && !selectedRun && (
        <div className="rounded-xl border border-dashed p-12 text-center" style={{ borderColor: C.border }}>
          <BookMarked className="h-10 w-10 mx-auto mb-3 text-[#C8D3EE]" />
          <p className="text-sm font-medium text-[#7A8AB0]">Selecciona un proceso para ver su bitácora</p>
        </div>
      )}

      {!loading && selectedRun && filtered.length === 0 && (
        <div className="rounded-xl border border-dashed p-8 text-center" style={{ borderColor: C.border }}>
          <p className="text-sm text-[#7A8AB0]">Sin entradas {filterCat ? `de tipo "${filterCat}"` : 'todavía'}</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(e => {
          const cat = catInfo(e.category);
          const author = e.author as { full_name: string | null; email: string } | null;
          return (
            <div key={e.id} className="rounded-xl border bg-white p-5 group" style={{ borderColor: C.border }}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full" style={{ background: cat.bg, color: cat.color }}>{cat.label}</span>
                  <span className="text-xs font-medium text-[#0D1A4A]">{author?.full_name || author?.email || 'Sistema'}</span>
                  <span className="text-xs text-[#C8D3EE]">·</span>
                  <span className="text-xs text-[#7A8AB0]">{formatDate(e.created_at)}</span>
                </div>
                <button onClick={() => handleDelete(e.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 text-[#C8D3EE] hover:text-red-400 transition-all shrink-0">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-sm text-[#0D1A4A] leading-relaxed whitespace-pre-wrap">{e.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────

type Tab = 'plantillas' | 'procesos' | 'bitacora';

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'plantillas', label: 'Plantillas',  icon: <ClipboardList className="h-4 w-4" /> },
  { key: 'procesos',   label: 'Procesos',    icon: <ListChecks className="h-4 w-4" /> },
  { key: 'bitacora',   label: 'Bitácora',    icon: <BookMarked className="h-4 w-4" /> },
];

export default function BitacoraPage() {
  const router = useRouter();
  const user = useAuthStore(s => s.user);
  const profile = useAuthStore(s => s.profile);
  const loading = useAuthStore(s => s.loading);
  const [activeTab, setActiveTab] = useState<Tab>('procesos');

  useEffect(() => {
    if (loading) return;
    if (!user) { router.push('/auth/login?redirect=/crm/bitacora'); return; }
    if (profile && !['superadmin', 'admin', 'ejecutivo', 'vendedor'].includes(profile.role)) {
      router.push('/crm');
    }
  }, [user, profile, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: C.bg }}>
        <Loader2 className="h-6 w-6 animate-spin text-[#1E2E8C]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: C.bg }}>
      {/* Topbar igual al CRM */}
      <div className="flex items-center justify-between px-6 h-14 border-b shrink-0 bg-white" style={{ borderColor: C.border }}>
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ background: 'linear-gradient(135deg, #1E2E8C, #2A3FA8)' }}>
            PC
          </div>
          <div className="leading-none">
            <div className="text-sm font-bold text-[#0D1A4A]">BITÁCORA & PROCESOS</div>
            <div className="text-[11px] text-[#FF8C42] font-medium">El Poder de Crear</div>
          </div>
        </div>
        <button onClick={() => router.push('/crm')} className="flex items-center gap-1.5 text-xs font-medium text-[#7A8AB0] hover:text-[#1E2E8C] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF0FF]">
          <ArrowLeft className="h-3.5 w-3.5" /> Volver al CRM
        </button>
      </div>

      <div className="flex-1 container mx-auto px-4 lg:px-8 py-8 max-w-6xl">
        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl p-1 border mb-8 w-fit" style={{ borderColor: C.border }}>
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all"
              style={activeTab === tab.key
                ? { background: C.primary, color: '#fff' }
                : { color: C.muted, background: 'transparent' }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'plantillas' && <TemplatesTab />}
        {activeTab === 'procesos'   && <RunsTab />}
        {activeTab === 'bitacora'   && <GlobalBitacoraTab />}
      </div>
    </div>
  );
}
