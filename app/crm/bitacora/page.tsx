'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth-store';
import {
  getTemplates, createTemplate, addStep, deleteStep,
  getRuns, getRunDetail, createRun, updateRunStatus, updateRunStep, addRunStep,
  addEntry, updateEntry, deleteEntry, getEntries, getCRMProfiles,
  addComment, deleteComment, getComments,
  type ProcessTemplate, type ProcessStep, type ProcessRun,
  type ProcessRunStep, type BitacoraEntry, type BitacoraBlock, type BitacoraComment,
} from '@/lib/supabase/bitacora';
import {
  BookOpen, ListChecks, FileText, Plus, ChevronRight, ChevronDown,
  CheckCircle2, Circle, Clock, AlertCircle, Trash2, X, Save,
  User, Calendar, Tag, MessageSquare, Loader2, ArrowLeft,
  ClipboardList, Pencil, MoreHorizontal, BookMarked, Search,
  Link, LayoutGrid, List, Flag, Minus, CheckSquare, AlignLeft,
} from 'lucide-react';
import { toast } from 'sonner';

// ─── Colores del CRM ──────────────────────────────────────────────────────────
const C = {
  primary: '#1E2E8C',
  accent: '#FE6E02',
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

const PRIORITIES: { key: BitacoraEntry['priority']; label: string; color: string; bg: string; dot: string }[] = [
  { key: 'alta',  label: 'Alta',  color: '#DC2626', bg: '#FEF2F2', dot: '#DC2626' },
  { key: 'media', label: 'Media', color: '#EA580C', bg: '#FFF7ED', dot: '#EA580C' },
  { key: 'baja',  label: 'Baja',  color: '#16A34A', bg: '#F0FDF4', dot: '#16A34A' },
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
function prioInfo(p: BitacoraEntry['priority']) {
  return PRIORITIES.find(x => x.key === p) ?? PRIORITIES[1];
}
function formatDate(iso: string) {
  return new Date(iso).toLocaleString('es-CL', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function formatShortDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
}
function isOverdue(dateStr: string | null) {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

// ─── Block Editor ─────────────────────────────────────────────────────────────

function BlockEditor({ blocks, onChange }: { blocks: BitacoraBlock[]; onChange: (b: BitacoraBlock[]) => void }) {
  const addBlock = (type: BitacoraBlock['type']) => {
    const newBlock: BitacoraBlock = { id: crypto.randomUUID(), type, content: '', checked: false };
    onChange([...blocks, newBlock]);
  };

  const updateBlock = (id: string, patch: Partial<BitacoraBlock>) => {
    onChange(blocks.map(b => b.id === id ? { ...b, ...patch } : b));
  };

  const removeBlock = (id: string) => {
    onChange(blocks.filter(b => b.id !== id));
  };

  return (
    <div className="space-y-2">
      {blocks.map(block => (
        <div key={block.id} className="flex items-start gap-2 group">
          {block.type === 'paragraph' && (
            <textarea
              className="flex-1 text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C] resize-none"
              style={{ borderColor: C.border }}
              placeholder="Escribe un párrafo..."
              rows={2}
              value={block.content ?? ''}
              onChange={e => updateBlock(block.id, { content: e.target.value })}
            />
          )}
          {block.type === 'checklist' && (
            <div className="flex-1 flex items-center gap-2 border rounded-lg px-3 py-2" style={{ borderColor: C.border }}>
              <input
                type="checkbox"
                checked={block.checked ?? false}
                onChange={e => updateBlock(block.id, { checked: e.target.checked })}
                className="h-4 w-4 rounded"
              />
              <input
                className="flex-1 text-sm outline-none bg-transparent"
                placeholder="Elemento de checklist..."
                value={block.content ?? ''}
                onChange={e => updateBlock(block.id, { content: e.target.value })}
                style={{ textDecoration: block.checked ? 'line-through' : 'none', color: block.checked ? C.muted : C.text }}
              />
            </div>
          )}
          {block.type === 'divider' && (
            <div className="flex-1 flex items-center gap-2 py-2">
              <div className="flex-1 h-px" style={{ background: C.border }} />
              <span className="text-xs text-[#C8D3EE]">──</span>
            </div>
          )}
          <button
            onClick={() => removeBlock(block.id)}
            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-[#C8D3EE] hover:text-red-400 transition-all shrink-0 mt-1"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}

      <div className="flex gap-1 pt-1">
        <button
          onClick={() => addBlock('paragraph')}
          className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-colors hover:bg-[#EBF0FF]"
          style={{ borderColor: C.border, color: C.muted }}
        >
          <AlignLeft className="h-3 w-3" /> Párrafo
        </button>
        <button
          onClick={() => addBlock('checklist')}
          className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-colors hover:bg-[#EBF0FF]"
          style={{ borderColor: C.border, color: C.muted }}
        >
          <CheckSquare className="h-3 w-3" /> Checklist
        </button>
        <button
          onClick={() => addBlock('divider')}
          className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-colors hover:bg-[#EBF0FF]"
          style={{ borderColor: C.border, color: C.muted }}
        >
          <Minus className="h-3 w-3" /> Separador
        </button>
      </div>
    </div>
  );
}

// ─── Block Renderer ───────────────────────────────────────────────────────────

function BlockRenderer({ blocks, entryId, onToggle }: { blocks: BitacoraBlock[]; entryId: string; onToggle: (blockId: string, checked: boolean) => void }) {
  return (
    <div className="space-y-1.5 mt-2">
      {blocks.map(block => (
        <div key={block.id}>
          {block.type === 'paragraph' && (
            <p className="text-sm text-[#0D1A4A] leading-relaxed whitespace-pre-wrap">{block.content}</p>
          )}
          {block.type === 'checklist' && (
            <label className="flex items-center gap-2 cursor-pointer group/check">
              <input
                type="checkbox"
                checked={block.checked ?? false}
                onChange={e => onToggle(block.id, e.target.checked)}
                className="h-4 w-4 rounded"
              />
              <span
                className="text-sm"
                style={{
                  textDecoration: block.checked ? 'line-through' : 'none',
                  color: block.checked ? C.muted : C.text
                }}
              >
                {block.content}
              </span>
            </label>
          )}
          {block.type === 'divider' && (
            <div className="h-px my-1" style={{ background: C.border }} />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Entry Card ───────────────────────────────────────────────────────────────

function EntryCard({
  entry,
  onDelete,
  onUpdate,
}: {
  entry: BitacoraEntry;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<BitacoraEntry>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(entry.body);
  const [editCat, setEditCat] = useState(entry.category);
  const [editPrio, setEditPrio] = useState(entry.priority);
  const [saving, setSaving] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<BitacoraComment[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [savingComment, setSavingComment] = useState(false);
  const [localBlocks, setLocalBlocks] = useState<BitacoraBlock[]>(entry.blocks ?? []);

  const cat = catInfo(entry.category);
  const prio = prioInfo(entry.priority ?? 'media');
  const author = entry.author as { full_name: string | null; email: string } | null;

  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      await updateEntry(entry.id, { body: editBody, category: editCat, priority: editPrio });
      onUpdate(entry.id, { body: editBody, category: editCat, priority: editPrio });
      setEditing(false);
      toast.success('Entrada actualizada');
    } catch { toast.error('Error al actualizar'); }
    finally { setSaving(false); }
  };

  const loadComments = async () => {
    const c = await getComments(entry.id);
    setComments(c);
  };

  const handleToggleComments = async () => {
    if (!showComments) await loadComments();
    setShowComments(v => !v);
  };

  const handleAddComment = async () => {
    if (!commentBody.trim()) return;
    setSavingComment(true);
    try {
      const c = await addComment(entry.id, commentBody.trim());
      setComments(prev => [...prev, c]);
      setCommentBody('');
    } catch { toast.error('Error al comentar'); }
    finally { setSavingComment(false); }
  };

  const handleDeleteComment = async (cId: string) => {
    await deleteComment(cId);
    setComments(prev => prev.filter(c => c.id !== cId));
  };

  const handleBlockToggle = async (blockId: string, checked: boolean) => {
    const updated = localBlocks.map(b => b.id === blockId ? { ...b, checked } : b);
    setLocalBlocks(updated);
    await updateEntry(entry.id, { blocks: updated });
  };

  if (editing) {
    return (
      <div className="rounded-xl border bg-white p-4 space-y-3" style={{ borderColor: C.primary }}>
        <textarea
          className="w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C] resize-none"
          style={{ borderColor: C.border }}
          rows={3}
          value={editBody}
          onChange={e => setEditBody(e.target.value)}
          placeholder="Texto de la entrada..."
        />
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(c => (
            <button key={c.key} onClick={() => setEditCat(c.key)}
              className="text-[10px] px-2 py-0.5 rounded-full font-medium border transition-colors"
              style={editCat === c.key ? { background: c.bg, color: c.color, borderColor: c.color } : { background: 'transparent', color: '#9CA3AF', borderColor: '#E5E7EB' }}>
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          {PRIORITIES.map(p => (
            <button key={p.key} onClick={() => setEditPrio(p.key)}
              className="text-[10px] px-2 py-0.5 rounded-full font-medium border flex items-center gap-1 transition-colors"
              style={editPrio === p.key ? { background: p.bg, color: p.color, borderColor: p.color } : { background: 'transparent', color: '#9CA3AF', borderColor: '#E5E7EB' }}>
              <span className="h-1.5 w-1.5 rounded-full inline-block" style={{ background: editPrio === p.key ? p.dot : '#9CA3AF' }} />
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setEditing(false)} className="text-xs px-3 py-1.5 rounded-lg border text-[#7A8AB0]" style={{ borderColor: C.border }}>Cancelar</button>
          <button onClick={handleSaveEdit} disabled={saving || !editBody.trim()} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg text-white font-semibold disabled:opacity-50" style={{ background: C.primary }}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Guardar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-white p-4 group" style={{ borderColor: C.border }}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full" style={{ background: cat.bg, color: cat.color }}>{cat.label}</span>
          <span className="text-[11px] font-medium flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ background: prio.bg, color: prio.color }}>
            <span className="h-1.5 w-1.5 rounded-full inline-block" style={{ background: prio.dot }} />
            {prio.label}
          </span>
          <span className="text-xs font-medium text-[#0D1A4A]">{author?.full_name || author?.email || 'Sistema'}</span>
          <span className="text-xs text-[#C8D3EE]">·</span>
          <span className="text-xs text-[#7A8AB0]">{formatDate(entry.created_at)}</span>
          {entry.due_date && (
            <span className="text-xs flex items-center gap-1" style={{ color: isOverdue(entry.due_date) ? '#DC2626' : C.muted }}>
              <Calendar className="h-3 w-3" />
              {isOverdue(entry.due_date) ? '⚠ ' : ''}{formatShortDate(entry.due_date)}
            </span>
          )}
          {entry.linked_url && (
            <a href={entry.linked_url} target="_blank" rel="noopener noreferrer"
              className="text-xs flex items-center gap-1 hover:underline" style={{ color: C.primary }}>
              <Link className="h-3 w-3" /> Ver referencia
            </a>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all shrink-0">
          <button onClick={() => setEditing(true)} className="p-1 rounded hover:bg-[#EBF0FF] text-[#C8D3EE] hover:text-[#1E2E8C] transition-colors">
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button onClick={() => onDelete(entry.id)} className="p-1 rounded hover:bg-red-50 text-[#C8D3EE] hover:text-red-400 transition-colors">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Content */}
      {localBlocks.length > 0 ? (
        <BlockRenderer blocks={localBlocks} entryId={entry.id} onToggle={handleBlockToggle} />
      ) : (
        <p className="text-sm text-[#0D1A4A] leading-relaxed whitespace-pre-wrap">{entry.body}</p>
      )}

      {/* Comments toggle */}
      <button
        onClick={handleToggleComments}
        className="mt-3 flex items-center gap-1 text-xs text-[#7A8AB0] hover:text-[#1E2E8C] transition-colors"
      >
        <MessageSquare className="h-3.5 w-3.5" />
        {showComments ? 'Ocultar comentarios' : `Comentarios${comments.length > 0 ? ` (${comments.length})` : ''}`}
      </button>

      {showComments && (
        <div className="mt-3 pl-3 border-l-2 space-y-2" style={{ borderColor: C.border }}>
          {comments.map(c => {
            const ca = c.author as { full_name: string | null; email: string } | null;
            return (
              <div key={c.id} className="group/c flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-medium text-[#0D1A4A]">{ca?.full_name || ca?.email || 'Sistema'}: </span>
                  <span className="text-xs text-[#7A8AB0]">{c.body}</span>
                  <span className="text-[10px] text-[#C8D3EE] ml-2">{formatDate(c.created_at)}</span>
                </div>
                <button onClick={() => handleDeleteComment(c.id)} className="opacity-0 group-hover/c:opacity-100 p-0.5 rounded hover:bg-red-50 text-[#C8D3EE] hover:text-red-400 transition-all shrink-0">
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
          <div className="flex gap-2 mt-2">
            <input
              className="flex-1 text-xs border rounded-lg px-2 py-1.5 outline-none focus:border-[#1E2E8C]"
              style={{ borderColor: C.border }}
              placeholder="Escribe un comentario..."
              value={commentBody}
              onChange={e => setCommentBody(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddComment(); }}
            />
            <button
              onClick={handleAddComment}
              disabled={savingComment || !commentBody.trim()}
              className="text-xs px-2.5 py-1.5 rounded-lg text-white font-semibold disabled:opacity-50"
              style={{ background: C.primary }}
            >
              {savingComment ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Enviar'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── New Entry Form ───────────────────────────────────────────────────────────

function NewEntryForm({ runId, onSaved }: { runId: string; onSaved: () => void }) {
  const [body, setBody] = useState('');
  const [cat, setCat] = useState<BitacoraEntry['category']>('general');
  const [prio, setPrio] = useState<BitacoraEntry['priority']>('media');
  const [dueDate, setDueDate] = useState('');
  const [linkedUrl, setLinkedUrl] = useState('');
  const [showExtras, setShowExtras] = useState(false);
  const [useBlocks, setUseBlocks] = useState(false);
  const [blocks, setBlocks] = useState<BitacoraBlock[]>([]);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!body.trim() && blocks.length === 0) return;
    setSaving(true);
    try {
      await addEntry(runId, body.trim(), cat, {
        priority: prio,
        due_date: dueDate || null,
        linked_url: linkedUrl || null,
        blocks: useBlocks && blocks.length > 0 ? blocks : null,
      });
      setBody(''); setCat('general'); setPrio('media'); setDueDate(''); setLinkedUrl('');
      setUseBlocks(false); setBlocks([]);
      toast.success('Entrada registrada');
      onSaved();
    } catch { toast.error('Error al guardar entrada'); }
    finally { setSaving(false); }
  };

  return (
    <div className="rounded-xl border bg-white p-4 space-y-3" style={{ borderColor: C.border }}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Nueva entrada</span>
        <button
          onClick={() => setUseBlocks(v => !v)}
          className="text-xs flex items-center gap-1 px-2 py-1 rounded-lg border transition-colors"
          style={useBlocks ? { background: C.lightBg, color: C.primary, borderColor: `${C.primary}40` } : { color: C.muted, borderColor: C.border }}
        >
          <AlignLeft className="h-3 w-3" /> Bloques
        </button>
      </div>

      {useBlocks ? (
        <BlockEditor blocks={blocks} onChange={setBlocks} />
      ) : (
        <textarea
          className="w-full text-sm border rounded-lg px-3 py-2.5 outline-none focus:border-[#1E2E8C] resize-none"
          style={{ borderColor: C.border }}
          placeholder="Registra una nota, decisión o incidencia..."
          rows={3}
          value={body}
          onChange={e => setBody(e.target.value)}
        />
      )}

      {/* Categories */}
      <div className="flex gap-1.5 flex-wrap">
        {CATEGORIES.map(c => (
          <button key={c.key} onClick={() => setCat(c.key)}
            className="text-[10px] px-2 py-0.5 rounded-full font-medium border transition-colors"
            style={cat === c.key ? { background: c.bg, color: c.color, borderColor: c.color } : { background: 'transparent', color: '#9CA3AF', borderColor: '#E5E7EB' }}>
            {c.label}
          </button>
        ))}
        <span className="text-[#C8D3EE] text-xs mx-1">|</span>
        {PRIORITIES.map(p => (
          <button key={p.key} onClick={() => setPrio(p.key)}
            className="text-[10px] px-2 py-0.5 rounded-full font-medium border flex items-center gap-1 transition-colors"
            style={prio === p.key ? { background: p.bg, color: p.color, borderColor: p.color } : { background: 'transparent', color: '#9CA3AF', borderColor: '#E5E7EB' }}>
            <span className="h-1.5 w-1.5 rounded-full inline-block" style={{ background: prio === p.key ? p.dot : '#9CA3AF' }} />
            {p.label}
          </button>
        ))}
      </div>

      {/* Extras toggle */}
      <button
        onClick={() => setShowExtras(v => !v)}
        className="text-xs text-[#7A8AB0] hover:text-[#1E2E8C] flex items-center gap-1 transition-colors"
      >
        {showExtras ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        Opciones adicionales
      </button>

      {showExtras && (
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-[#7A8AB0] mb-1 block">Fecha límite</label>
            <input
              type="date"
              className="w-full text-sm border rounded-lg px-3 py-1.5 outline-none"
              style={{ borderColor: C.border }}
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-[#7A8AB0] mb-1 block">URL de referencia</label>
            <input
              type="url"
              className="w-full text-sm border rounded-lg px-3 py-1.5 outline-none"
              style={{ borderColor: C.border }}
              placeholder="https://..."
              value={linkedUrl}
              onChange={e => setLinkedUrl(e.target.value)}
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving || (!body.trim() && blocks.length === 0)}
          className="flex items-center gap-1.5 text-xs font-semibold px-4 py-1.5 rounded-lg text-white disabled:opacity-50"
          style={{ background: C.primary }}
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />} Guardar
        </button>
      </div>
    </div>
  );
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
          <input className="w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C]" style={{ borderColor: C.border }} placeholder="Nombre de la plantilla" value={newTitle} onChange={e => setNewTitle(e.target.value)} />
          <textarea className="w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C] resize-none" style={{ borderColor: C.border }} placeholder="Descripción (opcional)" rows={2} value={newDesc} onChange={e => setNewDesc(e.target.value)} />
          <select className="w-full text-sm border rounded-lg px-3 py-2 outline-none" style={{ borderColor: C.border }} value={newCat} onChange={e => setNewCat(e.target.value)}>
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
            <button className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-[#F8F7FF] transition-colors" onClick={() => setExpanded(isOpen ? null : t.id)}>
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ background: C.lightBg }}>
                  <ClipboardList className="h-4 w-4 text-[#1E2E8C]" />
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
                    <input className="w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C]" style={{ borderColor: C.border }} placeholder="Título del paso" value={stepTitle} onChange={e => setStepTitle(e.target.value)} autoFocus />
                    <div className="flex gap-2">
                      <input className="flex-1 text-sm border rounded-lg px-3 py-2 outline-none" style={{ borderColor: C.border }} placeholder="Rol responsable (ej: ejecutivo)" value={stepRole} onChange={e => setStepRole(e.target.value)} />
                      <input className="w-24 text-sm border rounded-lg px-3 py-2 outline-none" style={{ borderColor: C.border }} placeholder="Días" type="number" value={stepDays} onChange={e => setStepDays(e.target.value)} />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => { setAddingStep(null); setStepTitle(''); setStepDays(''); setStepRole(''); }} className="text-xs px-3 py-1.5 rounded-lg border text-[#7A8AB0]" style={{ borderColor: C.border }}>Cancelar</button>
                      <button onClick={() => handleAddStep(t.id, steps)} disabled={saving || !stepTitle.trim()} className="text-xs px-3 py-1.5 rounded-lg text-white font-semibold disabled:opacity-50" style={{ background: C.primary }}>Agregar</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setAddingStep(t.id)} className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#1E2E8C] hover:underline">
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

// ─── Kanban View ──────────────────────────────────────────────────────────────

const KANBAN_COLS: { status: ProcessRun['status']; label: string; color: string; bg: string }[] = [
  { status: 'active',    label: 'En Curso',    color: '#1E2E8C', bg: '#EBF0FF' },
  { status: 'completed', label: 'Completado',  color: '#10B981', bg: '#ECFDF5' },
  { status: 'cancelled', label: 'Cancelado',   color: '#EF4444', bg: '#FEF2F2' },
];

function KanbanView({ runs, onOpen, onStatusChange }: {
  runs: ProcessRun[];
  onOpen: (id: string) => void;
  onStatusChange: (id: string, status: ProcessRun['status']) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {KANBAN_COLS.map(col => {
        const colRuns = runs.filter(r => r.status === col.status);
        return (
          <div key={col.status} className="rounded-xl border overflow-hidden" style={{ borderColor: C.border }}>
            <div className="px-4 py-3 flex items-center justify-between" style={{ background: col.bg }}>
              <span className="text-sm font-bold" style={{ color: col.color }}>{col.label}</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: col.color + '20', color: col.color }}>{colRuns.length}</span>
            </div>
            <div className="p-3 space-y-2 min-h-32" style={{ background: '#FAFAFA' }}>
              {colRuns.length === 0 && (
                <p className="text-xs text-center text-[#C8D3EE] py-6">Sin procesos</p>
              )}
              {colRuns.map(run => {
                const steps = run.steps ?? [];
                const done = steps.filter((s: ProcessRunStep) => s.status === 'completed').length;
                const prog = steps.length > 0 ? Math.round((done / steps.length) * 100) : null;
                const template = run.template as ProcessTemplate | null;
                return (
                  <div key={run.id} className="bg-white rounded-lg border p-3 shadow-sm" style={{ borderColor: C.border }}>
                    <div className="text-sm font-semibold text-[#0D1A4A] mb-1 leading-tight">{run.title}</div>
                    {template && <div className="text-xs text-[#7A8AB0] mb-2">{template.category || template.title}</div>}
                    {prog !== null && (
                      <div className="mb-2">
                        <div className="flex justify-between text-[10px] text-[#7A8AB0] mb-0.5">
                          <span>{done}/{steps.length} pasos</span>
                          <span>{prog}%</span>
                        </div>
                        <div className="h-1 rounded-full bg-[#EBF0FF] overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${prog}%`, background: 'linear-gradient(90deg, #1E2E8C, #FE6E02)' }} />
                        </div>
                      </div>
                    )}
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => onOpen(run.id)}
                        className="flex-1 text-xs py-1 rounded-md font-medium text-white"
                        style={{ background: C.primary }}
                      >
                        Ver detalle
                      </button>
                      {col.status !== 'completed' && (
                        <button
                          onClick={() => onStatusChange(run.id, col.status === 'active' ? 'completed' : 'active')}
                          className="text-xs px-2 py-1 rounded-md border font-medium"
                          style={{ borderColor: C.border, color: C.muted }}
                          title={col.status === 'active' ? 'Marcar completado' : 'Reactivar'}
                        >
                          {col.status === 'active' ? '✓' : '↺'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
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
  const [entries, setEntries] = useState<BitacoraEntry[]>([]);
  const [addingStep, setAddingStep] = useState(false);
  const [newStepTitle, setNewStepTitle] = useState('');

  const load = useCallback(async () => {
    const [detail, profs] = await Promise.all([getRunDetail(runId), getCRMProfiles()]);
    setRun(detail);
    setProfiles(profs);
    if (detail) setEntries(detail.entries ?? []);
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

  const handleDeleteEntry = async (id: string) => {
    await deleteEntry(id);
    setEntries(prev => prev.filter(e => e.id !== id));
    toast.success('Entrada eliminada');
  };

  const handleUpdateEntry = (id: string, updates: Partial<BitacoraEntry>) => {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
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
  const completed = steps.filter(s => s.status === 'completed').length;
  const progress = steps.length > 0 ? Math.round((completed / steps.length) * 100) : 0;

  return (
    <div className="space-y-6">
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

      {steps.length > 0 && (
        <div className="rounded-xl border bg-white p-4" style={{ borderColor: C.border }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#7A8AB0] uppercase tracking-wide">Progreso</span>
            <span className="text-sm font-bold text-[#0D1A4A]">{completed}/{steps.length} pasos</span>
          </div>
          <div className="h-2 rounded-full bg-[#EBF0FF] overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #1E2E8C, #FE6E02)' }} />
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
                  <div className="flex gap-1">
                    {STEP_STATUS.map(s => (
                      <button key={s.key} onClick={() => handleStepStatus(step.id, s.key)}
                        className="text-[10px] px-2 py-1 rounded-md font-medium transition-colors border"
                        style={step.status === s.key
                          ? { background: `${s.color}18`, color: s.color, borderColor: `${s.color}40` }
                          : { background: 'transparent', color: '#9CA3AF', borderColor: '#E5E7EB' }}>
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <select className="text-xs border rounded-md px-2 py-1 outline-none ml-auto" style={{ borderColor: C.border }} value={step.assigned_to ?? ''} onChange={e => handleAssign(step.id, e.target.value)}>
                    <option value="">Sin asignar</option>
                    {profiles.map(p => <option key={p.id} value={p.id}>{p.full_name || p.email}</option>)}
                  </select>
                </div>
              </div>
            ))}
          </div>
          <div className="px-5 py-3 border-t" style={{ borderColor: C.border }}>
            {addingStep ? (
              <div className="flex gap-2">
                <input className="flex-1 text-sm border rounded-lg px-3 py-1.5 outline-none" style={{ borderColor: C.border }} placeholder="Título del paso" value={newStepTitle} onChange={e => setNewStepTitle(e.target.value)} autoFocus onKeyDown={e => { if (e.key === 'Enter') handleAddStep(); if (e.key === 'Escape') setAddingStep(false); }} />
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

        {/* Bitácora del proceso */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#0D1A4A] flex items-center gap-2 px-1">
            <BookMarked className="h-4 w-4 text-[#1E2E8C]" /> Bitácora del proceso
          </h3>
          <NewEntryForm runId={runId} onSaved={async () => {
            const refreshed = await getEntries(runId);
            setEntries(refreshed);
          }} />
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {entries.length === 0 && (
              <div className="p-6 text-center text-xs text-[#C8D3EE]">
                <MessageSquare className="h-7 w-7 mx-auto mb-2" />
                Sin entradas todavía
              </div>
            )}
            {entries.map(e => (
              <EntryCard key={e.id} entry={e} onDelete={handleDeleteEntry} onUpdate={handleUpdateEntry} />
            ))}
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
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r, t] = await Promise.all([getRuns(), getTemplates()]);
      setRuns(r); setTemplates(t);
    } finally { setLoading(false); }
  }, []);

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

  const handleStatusChange = async (runId: string, status: ProcessRun['status']) => {
    await updateRunStatus(runId, status);
    load();
  };

  if (selectedRun) {
    return <RunDetail runId={selectedRun} onBack={() => { setSelectedRun(null); load(); }} />;
  }

  const filteredRuns = filterStatus ? runs.filter(r => r.status === filterStatus) : runs;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#0D1A4A]">Procesos en Ejecución</h2>
          <p className="text-sm text-[#7A8AB0]">Seguimiento de tareas y responsabilidades por evento</p>
        </div>
        <div className="flex gap-2">
          {/* View toggle */}
          <div className="flex border rounded-lg overflow-hidden" style={{ borderColor: C.border }}>
            <button
              onClick={() => setViewMode('list')}
              className="px-3 py-2 flex items-center gap-1 text-xs font-medium transition-colors"
              style={viewMode === 'list' ? { background: C.primary, color: '#fff' } : { color: C.muted, background: 'transparent' }}
            >
              <List className="h-3.5 w-3.5" /> Lista
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className="px-3 py-2 flex items-center gap-1 text-xs font-medium transition-colors"
              style={viewMode === 'kanban' ? { background: C.primary, color: '#fff' } : { color: C.muted, background: 'transparent' }}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>
          <button
            onClick={() => setCreating(true)}
            className="flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg text-white"
            style={{ background: C.primary }}
          >
            <Plus className="h-4 w-4" /> Iniciar Proceso
          </button>
        </div>
      </div>

      {/* Filtros — solo en lista */}
      {viewMode === 'list' && (
        <div className="flex gap-2">
          {[{ v: 'active', label: 'Activos' }, { v: 'completed', label: 'Completados' }, { v: '', label: 'Todos' }].map(f => (
            <button key={f.v} onClick={() => setFilterStatus(f.v)}
              className="text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors"
              style={filterStatus === f.v
                ? { background: C.lightBg, color: C.primary, borderColor: `${C.primary}40` }
                : { background: 'transparent', color: C.muted, borderColor: C.border }}>
              {f.label}
            </button>
          ))}
        </div>
      )}

      {creating && (
        <div className="rounded-xl border p-5 bg-white space-y-3" style={{ borderColor: C.border }}>
          <div className="text-sm font-semibold text-[#0D1A4A]">Nuevo proceso</div>
          <input className="w-full text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C]" style={{ borderColor: C.border }} placeholder="Nombre del proceso (ej: Curso Excel Empresa ABC)" value={newTitle} onChange={e => setNewTitle(e.target.value)} autoFocus />
          <select className="w-full text-sm border rounded-lg px-3 py-2 outline-none" style={{ borderColor: C.border }} value={newTemplate} onChange={e => setNewTemplate(e.target.value)}>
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

      {!loading && viewMode === 'kanban' && (
        <KanbanView runs={runs} onOpen={setSelectedRun} onStatusChange={handleStatusChange} />
      )}

      {!loading && viewMode === 'list' && (
        <>
          {filteredRuns.length === 0 && (
            <div className="rounded-xl border border-dashed p-12 text-center" style={{ borderColor: C.border }}>
              <ListChecks className="h-10 w-10 mx-auto mb-3 text-[#C8D3EE]" />
              <p className="text-sm font-medium text-[#7A8AB0]">No hay procesos {filterStatus === 'active' ? 'activos' : filterStatus === 'completed' ? 'completados' : ''}</p>
            </div>
          )}
          <div className="space-y-3">
            {filteredRuns.map(run => {
              const steps = run.steps ?? [];
              const done = steps.filter((s: ProcessRunStep) => s.status === 'completed').length;
              const progress = steps.length > 0 ? Math.round((done / steps.length) * 100) : null;
              const template = run.template as ProcessTemplate | null;
              return (
                <button key={run.id} onClick={() => setSelectedRun(run.id)}
                  className="w-full text-left rounded-xl border bg-white p-5 hover:border-[#1E2E8C] hover:shadow-sm transition-all group"
                  style={{ borderColor: C.border }}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="h-9 w-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: C.lightBg }}>
                        <ListChecks className="h-4 w-4 text-[#1E2E8C]" />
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
                        <span>{done}/{steps.length} pasos</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#EBF0FF] overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #1E2E8C, #FE6E02)' }} />
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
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
  const [search, setSearch] = useState('');

  useEffect(() => {
    getRuns().then(setRuns);
  }, []);

  const loadEntries = useCallback(async (runId: string) => {
    if (!runId) { setEntries([]); return; }
    setLoading(true);
    try {
      setEntries(await getEntries(runId));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadEntries(selectedRun); }, [selectedRun, loadEntries]);

  const handleDeleteEntry = async (id: string) => {
    await deleteEntry(id);
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  const handleUpdateEntry = (id: string, updates: Partial<BitacoraEntry>) => {
    setEntries(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const filtered = entries
    .filter(e => !filterCat || e.category === filterCat)
    .filter(e => !search || e.body.toLowerCase().includes(search.toLowerCase()));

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
          <div className="mt-3">
            <NewEntryForm runId={selectedRun} onSaved={() => loadEntries(selectedRun)} />
          </div>
        )}
      </div>

      {/* Búsqueda + Filtros */}
      {entries.length > 0 && (
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C8D3EE]" />
            <input
              type="text"
              className="w-full text-sm border rounded-lg pl-9 pr-3 py-2 outline-none focus:border-[#1E2E8C]"
              style={{ borderColor: C.border }}
              placeholder="Buscar en entradas..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setFilterCat('')} className="text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors" style={filterCat === '' ? { background: C.lightBg, color: C.primary, borderColor: `${C.primary}40` } : { background: 'transparent', color: C.muted, borderColor: C.border }}>Todas</button>
            {CATEGORIES.map(cat => (
              <button key={cat.key} onClick={() => setFilterCat(cat.key)} className="text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors"
                style={filterCat === cat.key ? { background: cat.bg, color: cat.color, borderColor: cat.color } : { background: 'transparent', color: C.muted, borderColor: C.border }}>
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && <div className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-[#7A8AB0]" /></div>}

      {!loading && !selectedRun && (
        <div className="rounded-xl border border-dashed p-12 text-center" style={{ borderColor: C.border }}>
          <BookMarked className="h-10 w-10 mx-auto mb-3 text-[#C8D3EE]" />
          <p className="text-sm font-medium text-[#7A8AB0]">Selecciona un proceso para ver su bitácora</p>
        </div>
      )}

      {!loading && selectedRun && filtered.length === 0 && (
        <div className="rounded-xl border border-dashed p-8 text-center" style={{ borderColor: C.border }}>
          <p className="text-sm text-[#7A8AB0]">Sin entradas {search ? `con "${search}"` : filterCat ? `de tipo "${filterCat}"` : 'todavía'}</p>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map(e => (
          <EntryCard key={e.id} entry={e} onDelete={handleDeleteEntry} onUpdate={handleUpdateEntry} />
        ))}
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
      <div className="flex items-center justify-between px-6 h-14 border-b shrink-0 bg-white" style={{ borderColor: C.border }}>
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg flex items-center justify-center text-white text-xs font-bold" style={{ background: 'linear-gradient(135deg, #1E2E8C, #2A3FA8)' }}>
            PC
          </div>
          <div className="leading-none">
            <div className="text-sm font-bold text-[#0D1A4A]">BITÁCORA & PROCESOS</div>
            <div className="text-[11px] text-[#FE6E02] font-medium">El Poder de Crear</div>
          </div>
        </div>
        <button onClick={() => router.push('/crm')} className="flex items-center gap-1.5 text-xs font-medium text-[#7A8AB0] hover:text-[#1E2E8C] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF0FF]">
          <ArrowLeft className="h-3.5 w-3.5" /> Volver al CRM
        </button>
      </div>

      <div className="flex-1 container mx-auto px-4 lg:px-8 py-8 max-w-6xl">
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
