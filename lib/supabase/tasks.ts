import { supabase } from './client';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: 'pendiente' | 'en_proceso' | 'finalizada' | 'cancelada';
  priority: 'alta' | 'media' | 'baja';
  created_by: string | null;
  due_date: string | null;
  created_at: string;
  assignees?: { id: string; full_name: string | null; email: string }[];
  creator?: { full_name: string | null; email: string } | null;
}

export interface UserProfile {
  id: string;
  full_name: string | null;
  email: string;
  role: string;
}

export async function getMyTasks(userId: string): Promise<Task[]> {
  const [{ data: created }, { data: assigned }] = await Promise.all([
    supabase.from('tasks').select('*').eq('created_by', userId),
    supabase
      .from('task_assignments')
      .select('task_id')
      .eq('user_id', userId),
  ]);

  const assignedIds = (assigned || []).map((r) => r.task_id);
  let extra: Task[] = [];
  if (assignedIds.length > 0) {
    const { data } = await supabase
      .from('tasks')
      .select('*')
      .in('id', assignedIds);
    extra = data || [];
  }

  const all = [...(created || []), ...extra];
  const seen = new Set<string>();
  const unique = all.filter((t) => {
    if (seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });

  // Enrich with assignees
  const enriched = await Promise.all(
    unique.map(async (task) => {
      const { data: assignments } = await supabase
        .from('task_assignments')
        .select('user_id, profiles(full_name, email)')
        .eq('task_id', task.id);

      const assignees = (assignments || []).map((a: any) => ({
        id: a.user_id,
        full_name: a.profiles?.full_name ?? null,
        email: a.profiles?.email ?? '',
      }));

      return { ...task, assignees } as Task;
    })
  );

  return enriched.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function createTask(data: {
  title: string;
  description?: string;
  priority?: string;
  due_date?: string;
  assignee_ids: string[];
}): Promise<Task> {
  const { data: { user } } = await supabase.auth.getUser();

  const { data: task, error } = await supabase
    .from('tasks')
    .insert({
      title: data.title,
      description: data.description || null,
      priority: data.priority || 'media',
      due_date: data.due_date || null,
      status: 'pendiente',
      created_by: user?.id ?? null,
    })
    .select()
    .single();

  if (error) throw error;

  if (data.assignee_ids.length > 0) {
    await supabase.from('task_assignments').insert(
      data.assignee_ids.map((uid) => ({ task_id: task.id, user_id: uid }))
    );
  }

  return task as Task;
}

export async function updateTaskStatus(
  taskId: string,
  status: Task['status']
): Promise<void> {
  const { error } = await supabase
    .from('tasks')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', taskId);

  if (error) throw error;
}

export async function getUsers(): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .order('full_name');

  if (error) throw error;
  return data as UserProfile[];
}

export async function getPendingTaskCount(userId: string): Promise<number> {
  const tasks = await getMyTasks(userId);
  return tasks.filter((t) => t.status === 'pendiente').length;
}
