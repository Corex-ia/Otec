import { supabase } from './client';

export interface LessonComment {
  id: string;
  lesson_id: string;
  user_id: string | null;
  parent_id: string | null;
  body: string;
  created_at: string;
  author?: { full_name: string | null; email: string } | null;
  replies?: LessonComment[];
}

export async function getComments(lessonId: string): Promise<LessonComment[]> {
  const { data, error } = await supabase
    .from('lesson_comments')
    .select('*, author:profiles(full_name, email)')
    .eq('lesson_id', lessonId)
    .order('created_at', { ascending: true });
  if (error) return [];
  const all = (data ?? []) as LessonComment[];
  const roots = all.filter((c) => !c.parent_id);
  roots.forEach((r) => {
    r.replies = all.filter((c) => c.parent_id === r.id);
  });
  return roots;
}

export async function addComment(
  lessonId: string,
  body: string,
  parentId?: string
): Promise<LessonComment> {
  const { data: { user } } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('lesson_comments')
    .insert({ lesson_id: lessonId, user_id: user?.id, body, parent_id: parentId ?? null })
    .select('*, author:profiles(full_name, email)')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteComment(commentId: string): Promise<void> {
  const { error } = await supabase.from('lesson_comments').delete().eq('id', commentId);
  if (error) throw error;
}
