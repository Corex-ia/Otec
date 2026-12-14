import { supabase } from './client';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ProcessTemplate {
  id: string;
  title: string;
  description: string | null;
  category: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  steps?: ProcessStep[];
}

export interface ProcessStep {
  id: string;
  template_id: string;
  title: string;
  description: string | null;
  order_index: number;
  default_assignee_role: string | null;
  estimated_days: number | null;
  created_at: string;
}

export interface ProcessRun {
  id: string;
  template_id: string | null;
  title: string;
  deal_id: string | null;
  status: 'active' | 'completed' | 'cancelled';
  created_by: string | null;
  created_at: string;
  updated_at: string;
  template?: ProcessTemplate;
  steps?: ProcessRunStep[];
  entries?: BitacoraEntry[];
}

export interface ProcessRunStep {
  id: string;
  run_id: string;
  step_id: string | null;
  title: string;
  description: string | null;
  order_index: number;
  assigned_to: string | null;
  status: 'pending' | 'in_progress' | 'completed';
  due_date: string | null;
  completed_at: string | null;
  completed_by: string | null;
  created_at: string;
  assignee?: { full_name: string | null; email: string } | null;
}

export interface BitacoraBlock {
  id: string;
  type: 'paragraph' | 'checklist' | 'divider';
  content?: string;
  checked?: boolean;
}

export interface BitacoraComment {
  id: string;
  entry_id: string;
  user_id: string | null;
  body: string;
  created_at: string;
  author?: { full_name: string | null; email: string } | null;
}

export interface BitacoraEntry {
  id: string;
  run_id: string;
  user_id: string | null;
  body: string;
  category: 'general' | 'gestion' | 'incidencia' | 'comunicacion';
  priority: 'alta' | 'media' | 'baja';
  due_date: string | null;
  linked_url: string | null;
  blocks: BitacoraBlock[] | null;
  created_at: string;
  author?: { full_name: string | null; email: string } | null;
  comments?: BitacoraComment[];
}

// ─── Templates ───────────────────────────────────────────────────────────────

export async function getTemplates(): Promise<ProcessTemplate[]> {
  const { data, error } = await supabase
    .from('process_templates')
    .select('*, steps:process_steps(*)')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createTemplate(
  title: string,
  description: string,
  category: string
): Promise<ProcessTemplate> {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('process_templates')
    .insert({ title, description, category, created_by: user?.id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function addStep(
  templateId: string,
  step: { title: string; description?: string; order_index: number; default_assignee_role?: string; estimated_days?: number }
): Promise<ProcessStep> {
  const { data, error } = await supabase
    .from('process_steps')
    .insert({ template_id: templateId, ...step })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteStep(stepId: string): Promise<void> {
  const { error } = await supabase.from('process_steps').delete().eq('id', stepId);
  if (error) throw error;
}

// ─── Runs ─────────────────────────────────────────────────────────────────────

export async function getRuns(status?: string): Promise<ProcessRun[]> {
  let q = supabase
    .from('process_runs')
    .select('*, template:process_templates(title, category)')
    .order('created_at', { ascending: false });
  if (status) q = q.eq('status', status);
  const { data, error } = await q;
  if (error) throw error;
  return data ?? [];
}

export async function getRunDetail(runId: string): Promise<ProcessRun | null> {
  const { data, error } = await supabase
    .from('process_runs')
    .select(`*, template:process_templates(title, category)`)
    .eq('id', runId)
    .single();
  if (error || !data) return null;

  const { data: steps } = await supabase
    .from('process_run_steps')
    .select('*')
    .eq('run_id', runId)
    .order('order_index');

  const { data: entries } = await supabase
    .from('bitacora_entries')
    .select('*')
    .eq('run_id', runId)
    .order('created_at', { ascending: false });

  data.steps = (steps ?? []) as ProcessRunStep[];
  data.entries = (entries ?? []) as BitacoraEntry[];
  return data;
}

export async function createRun(
  title: string,
  templateId: string | null,
  dealId?: string | null
): Promise<ProcessRun> {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('process_runs')
    .insert({ title, template_id: templateId, deal_id: dealId ?? null, created_by: user?.id, status: 'active' })
    .select()
    .single();
  if (error) throw error;

  // Copy steps from template
  if (templateId) {
    const { data: steps } = await supabase
      .from('process_steps')
      .select('*')
      .eq('template_id', templateId)
      .order('order_index');
    if (steps?.length) {
      await supabase.from('process_run_steps').insert(
        steps.map((s: ProcessStep) => ({
          run_id: data.id,
          step_id: s.id,
          title: s.title,
          description: s.description,
          order_index: s.order_index,
        }))
      );
    }
  }
  return data;
}

export async function updateRunStatus(runId: string, status: 'active' | 'completed' | 'cancelled'): Promise<void> {
  const { error } = await supabase.from('process_runs').update({ status, updated_at: new Date().toISOString() }).eq('id', runId);
  if (error) throw error;
}

// ─── Run Steps ────────────────────────────────────────────────────────────────

export async function updateRunStep(
  stepId: string,
  updates: { status?: 'pending' | 'in_progress' | 'completed'; assigned_to?: string | null; due_date?: string | null }
): Promise<void> {
  const payload: Record<string, unknown> = { ...updates };
  if (updates.status === 'completed') {
    const { data: { user } } = await supabase.auth.getUser();
    payload.completed_at = new Date().toISOString();
    payload.completed_by = user?.id;
  }
  const { error } = await supabase.from('process_run_steps').update(payload).eq('id', stepId);
  if (error) throw error;
}

export async function addRunStep(
  runId: string,
  title: string,
  orderIndex: number
): Promise<ProcessRunStep> {
  const { data, error } = await supabase
    .from('process_run_steps')
    .insert({ run_id: runId, title, order_index: orderIndex, status: 'pending' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── Bitácora Entries ─────────────────────────────────────────────────────────

export async function getEntries(runId: string): Promise<BitacoraEntry[]> {
  const { data, error } = await supabase
    .from('bitacora_entries')
    .select('*, author:profiles(full_name, email)')
    .eq('run_id', runId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function addEntry(
  runId: string,
  body: string,
  category: BitacoraEntry['category'],
  options?: { priority?: BitacoraEntry['priority']; due_date?: string | null; linked_url?: string | null; blocks?: BitacoraBlock[] | null }
): Promise<BitacoraEntry> {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('bitacora_entries')
    .insert({
      run_id: runId,
      user_id: user?.id,
      body,
      category,
      priority: options?.priority ?? 'media',
      due_date: options?.due_date ?? null,
      linked_url: options?.linked_url ?? null,
      blocks: options?.blocks ?? null,
    })
    .select('*, author:profiles(full_name, email)')
    .single();
  if (error) throw error;
  return data;
}

export async function updateEntry(
  entryId: string,
  updates: Partial<Pick<BitacoraEntry, 'body' | 'category' | 'priority' | 'due_date' | 'linked_url' | 'blocks'>>
): Promise<void> {
  const { error } = await supabase.from('bitacora_entries').update(updates).eq('id', entryId);
  if (error) throw error;
}

export async function deleteEntry(entryId: string): Promise<void> {
  const { error } = await supabase.from('bitacora_entries').delete().eq('id', entryId);
  if (error) throw error;
}

export async function getComments(entryId: string): Promise<BitacoraComment[]> {
  const { data, error } = await supabase
    .from('bitacora_comments')
    .select('*, author:profiles(full_name, email)')
    .eq('entry_id', entryId)
    .order('created_at');
  if (error) return [];
  return data ?? [];
}

export async function addComment(entryId: string, body: string): Promise<BitacoraComment> {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('bitacora_comments')
    .insert({ entry_id: entryId, user_id: user?.id, body })
    .select('*, author:profiles(full_name, email)')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteComment(commentId: string): Promise<void> {
  const { error } = await supabase.from('bitacora_comments').delete().eq('id', commentId);
  if (error) throw error;
}

export async function getRunsByDeal(dealId: string): Promise<ProcessRun[]> {
  const { data, error } = await supabase
    .from('process_runs')
    .select('*, template:process_templates(title, category)')
    .eq('deal_id', dealId)
    .order('created_at', { ascending: false });
  if (error) return [];
  return data ?? [];
}

export async function getAllRunsWithSteps(): Promise<(ProcessRun & { steps_total: number; steps_done: number; last_entry: string | null })[]> {
  const { data: runs } = await supabase
    .from('process_runs')
    .select('*, template:process_templates(title, category)')
    .order('created_at', { ascending: false });
  if (!runs?.length) return [];

  const runIds = runs.map((r: ProcessRun) => r.id);
  const { data: steps } = await supabase
    .from('process_run_steps')
    .select('run_id, status')
    .in('run_id', runIds);
  const { data: entries } = await supabase
    .from('bitacora_entries')
    .select('run_id, created_at')
    .in('run_id', runIds)
    .order('created_at', { ascending: false });

  return runs.map((r: ProcessRun) => {
    const runSteps = (steps ?? []).filter((s: { run_id: string; status: string }) => s.run_id === r.id);
    const lastEntry = (entries ?? []).find((e: { run_id: string; created_at: string }) => e.run_id === r.id);
    return {
      ...r,
      steps_total: runSteps.length,
      steps_done: runSteps.filter((s: { run_id: string; status: string }) => s.status === 'completed').length,
      last_entry: lastEntry?.created_at ?? null,
    };
  });
}

// ─── Profiles for assignee picker ────────────────────────────────────────────

export async function getCRMProfiles(): Promise<{ id: string; full_name: string | null; email: string; role: string }[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .in('role', ['superadmin', 'admin', 'ejecutivo', 'vendedor'])
    .order('full_name');
  if (error) return [];
  return data ?? [];
}
