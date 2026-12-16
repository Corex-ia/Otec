import { supabase } from './client';

export interface Notification {
  id: string;
  user_id: string;
  type: 'info' | 'tarea' | 'alerta' | 'sistema';
  title: string;
  body: string | null;
  read: boolean;
  related_task_id: string | null;
  created_at: string;
}

export async function getNotifications(userId: string): Promise<Notification[]> {
  const { data } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  return (data as Notification[]) ?? [];
}

export async function markAsRead(notificationId: string): Promise<void> {
  await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', notificationId);
}

export async function markAllAsRead(userId: string): Promise<void> {
  await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', userId)
    .eq('read', false);
}

export async function getUnreadCount(userId: string): Promise<number> {
  const { count } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('read', false);
  return count ?? 0;
}

export function subscribeToNotifications(
  userId: string,
  onNew: (n: Notification) => void
): () => void {
  const channel = supabase
    .channel('notifications-' + userId)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: 'user_id=eq.' + userId,
      },
      (payload) => onNew(payload.new as Notification)
    )
    .subscribe();
  return () => { supabase.removeChannel(channel); };
}
