'use client';

import { useEffect, useState, useCallback } from 'react';
import { Trash2, MessageSquare, Reply, Loader2, Send } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import {
  getComments,
  addComment,
  deleteComment,
  type LessonComment,
} from '@/lib/supabase/lesson-comments';

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'ahora';
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `hace ${days} día${days !== 1 ? 's' : ''}`;
}

function initials(name: string | null | undefined, email: string): string {
  if (name) return name.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase();
  return email[0].toUpperCase();
}

function displayName(author: LessonComment['author']): string {
  return author?.full_name || author?.email || 'Anónimo';
}

interface CommentItemProps {
  comment: LessonComment;
  currentUserId: string | null;
  onReply: (parentId: string) => void;
  onDelete: (id: string) => void;
  isReply?: boolean;
}

function CommentItem({ comment, currentUserId, onReply, onDelete, isReply }: CommentItemProps) {
  const name = displayName(comment.author);
  const ini = initials(comment.author?.full_name, comment.author?.email ?? '?');
  const isOwn = currentUserId === comment.user_id;

  return (
    <div className={`group flex gap-3 ${isReply ? 'ml-10 mt-2' : ''}`}>
      <div
        className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white"
        style={{ background: '#1E2E8C' }}
      >
        {ini}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold" style={{ color: '#0D1A4A' }}>{name}</span>
          <span className="text-xs" style={{ color: '#7A8AB0' }}>{timeAgo(comment.created_at)}</span>
        </div>
        <p className="text-sm mt-0.5 leading-relaxed" style={{ color: '#0D1A4A' }}>{comment.body}</p>
        <div className="flex items-center gap-3 mt-1">
          {!isReply && (
            <button
              onClick={() => onReply(comment.id)}
              className="flex items-center gap-1 text-xs font-medium hover:underline transition-colors"
              style={{ color: '#7A8AB0' }}
            >
              <Reply className="h-3 w-3" />
              Responder
            </button>
          )}
          {isOwn && (
            <button
              onClick={() => onDelete(comment.id)}
              className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-xs transition-all hover:text-red-500"
              style={{ color: '#C8D3EE' }}
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
        {/* Replies */}
        {!isReply && (comment.replies ?? []).map((r) => (
          <CommentItem
            key={r.id}
            comment={r}
            currentUserId={currentUserId}
            onReply={onReply}
            onDelete={onDelete}
            isReply
          />
        ))}
      </div>
    </div>
  );
}

export function LessonQA({ lessonId }: { lessonId: string }) {
  const [comments, setComments] = useState<LessonComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const totalCount = comments.reduce((acc, c) => acc + 1 + (c.replies?.length ?? 0), 0);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setCurrentUserId(data.user?.id ?? null));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setComments(await getComments(lessonId));
    setLoading(false);
  }, [lessonId]);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const handleSubmit = async () => {
    if (!body.trim()) return;
    setSaving(true);
    try {
      await addComment(lessonId, body.trim(), replyTo ?? undefined);
      setBody('');
      setReplyTo(null);
      load();
    } catch {
      // silent
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteComment(id);
    load();
  };

  return (
    <div className="mt-4 rounded-xl border overflow-hidden" style={{ borderColor: '#C8D3EE' }}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#F8F7FF] transition-colors"
        style={{ background: '#fff' }}
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4" style={{ color: '#1E2E8C' }} />
          <span className="text-sm font-semibold" style={{ color: '#0D1A4A' }}>
            Preguntas y Respuestas
          </span>
          {totalCount > 0 && (
            <span
              className="text-xs font-bold px-1.5 py-0.5 rounded-full"
              style={{ background: '#EBF0FF', color: '#1E2E8C' }}
            >
              {totalCount}
            </span>
          )}
        </div>
        <span className="text-xs" style={{ color: '#7A8AB0' }}>{open ? 'Ocultar' : 'Ver'}</span>
      </button>

      {open && (
        <div className="border-t px-4 py-4 space-y-4" style={{ borderColor: '#C8D3EE', background: '#F8F7FF' }}>
          {/* Input nueva pregunta */}
          <div>
            {replyTo && (
              <div className="text-xs mb-1 flex items-center gap-1" style={{ color: '#7A8AB0' }}>
                <Reply className="h-3 w-3" />
                Respondiendo a un comentario —{' '}
                <button onClick={() => setReplyTo(null)} className="underline">cancelar</button>
              </div>
            )}
            <div className="flex gap-2">
              <input
                className="flex-1 text-sm border rounded-lg px-3 py-2 outline-none focus:border-[#1E2E8C] bg-white"
                style={{ borderColor: '#C8D3EE' }}
                placeholder={replyTo ? 'Escribe tu respuesta...' : 'Haz una pregunta sobre esta lección...'}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
              />
              <button
                onClick={handleSubmit}
                disabled={saving || !body.trim()}
                className="px-3 py-2 rounded-lg text-white disabled:opacity-50 flex items-center gap-1.5 text-sm font-semibold transition-opacity"
                style={{ background: '#1E2E8C' }}
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Lista de comentarios */}
          {loading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#7A8AB0' }} />
            </div>
          ) : comments.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color: '#C8D3EE' }}>
              Sé el primero en hacer una pregunta
            </p>
          ) : (
            <div className="space-y-4">
              {comments.map((c) => (
                <CommentItem
                  key={c.id}
                  comment={c}
                  currentUserId={currentUserId}
                  onReply={(id) => setReplyTo(id)}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
