import { supabase } from './client';

export interface LessonNote {
  id: string;
  lesson_id: string;
  user_id: string;
  content: string;
  updated_at: string;
}

export async function getNote(lessonId: string): Promise<LessonNote | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from('lesson_notes')
    .select('*')
    .eq('lesson_id', lessonId)
    .eq('user_id', user.id)
    .single();
  return data ?? null;
}

export async function saveNote(lessonId: string, content: string): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from('lesson_notes').upsert(
    { lesson_id: lessonId, user_id: user.id, content, updated_at: new Date().toISOString() },
    { onConflict: 'lesson_id,user_id' }
  );
}
