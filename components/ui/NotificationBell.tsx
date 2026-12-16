'use client';

import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import {
  type Notification,
  getNotifications,
  markAllAsRead,
  subscribeToNotifications,
} from '@/lib/supabase/notifications';

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'ahora';
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs}h`;
  return `hace ${Math.floor(hrs / 24)} días`;
}

const TYPE_ICONS: Record<string, string> = {
  tarea: '📋',
  alerta: '⚠️',
  sistema: '⚙️',
  info: 'ℹ️',
};

interface NotificationBellProps {
  userId: string;
}

export function NotificationBell({ userId }: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!userId) return;
    getNotifications(userId).then(setNotifications);
    const unsub = subscribeToNotifications(userId, (n) => {
      setNotifications((prev) => [n, ...prev]);
    });
    return unsub;
  }, [userId]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleOpen = () => setOpen((v) => !v);

  const handleMarkAll = async () => {
    await markAllAsRead(userId);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={handleOpen}
        className="relative p-2 rounded-lg text-[#7A8AB0] hover:text-[#1E2E8C] hover:bg-[#EBF0FF] transition-colors"
        aria-label="Notificaciones"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center leading-none">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-80 rounded-xl border shadow-xl z-50 overflow-hidden"
          style={{ borderColor: '#C8D3EE', background: '#fff' }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 border-b"
            style={{ borderColor: '#C8D3EE', background: '#F8F7FF' }}
          >
            <span className="text-sm font-semibold text-[#0D1A4A]">Notificaciones</span>
            {unread > 0 && (
              <button
                onClick={handleMarkAll}
                className="text-xs text-[#1E2E8C] hover:underline font-medium"
              >
                Marcar todas leídas
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-[#EBF0FF]">
            {notifications.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#7A8AB0]">
                <Bell className="h-7 w-7 mx-auto mb-2 opacity-30" />
                No tienes notificaciones nuevas
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="px-4 py-3 flex gap-3 items-start transition-colors"
                  style={{ background: n.read ? '#fff' : '#EBF0FF' }}
                >
                  <span className="text-lg shrink-0 mt-0.5">{TYPE_ICONS[n.type] ?? 'ℹ️'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#0D1A4A] leading-tight truncate">{n.title}</p>
                    {n.body && (
                      <p className="text-xs text-[#7A8AB0] mt-0.5 line-clamp-2">{n.body}</p>
                    )}
                    <p className="text-[10px] text-[#7A8AB0] mt-1">{timeAgo(n.created_at)}</p>
                  </div>
                  {!n.read && (
                    <span className="shrink-0 mt-1.5 h-2 w-2 rounded-full bg-[#1E2E8C]" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
