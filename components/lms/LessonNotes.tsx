'use client';

import { useEffect, useRef, useState } from 'react';
import { Notebook, Save, Loader2, CheckCheck } from 'lucide-react';
import { getNote, saveNote } from '@/lib/supabase/lesson-notes';

type SaveState = 'idle' | 'saving' | 'saved';

export function LessonNotes({ lessonId }: { lessonId: string }) {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!open || loaded) return;
    getNote(lessonId).then((n) => {
      setContent(n?.content ?? '');
      setLoaded(true);
    });
  }, [open, lessonId, loaded]);

  const handleChange = (val: string) => {
    setContent(val);
    setSaveState('idle');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setSaveState('saving');
      await saveNote(lessonId, val);
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2000);
    }, 1200);
  };

  return (
    <div className="mt-3 rounded-xl border overflow-hidden" style={{ borderColor: '#C8D3EE' }}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-[#F8F7FF] transition-colors"
        style={{ background: '#fff' }}
      >
        <div className="flex items-center gap-2">
          <Notebook className="h-4 w-4" style={{ color: '#1E2E8C' }} />
          <span className="text-sm font-semibold" style={{ color: '#0D1A4A' }}>
            Mis Notas
          </span>
          {content && !open && (
            <span className="text-xs" style={{ color: '#7A8AB0' }}>• editado</span>
          )}
        </div>
        <span className="text-xs" style={{ color: '#7A8AB0' }}>{open ? 'Ocultar' : 'Abrir'}</span>
      </button>

      {open && (
        <div className="border-t px-4 py-3" style={{ borderColor: '#C8D3EE', background: '#F8F7FF' }}>
          <div className="relative">
            <textarea
              className="w-full text-sm border rounded-lg px-3 py-2.5 outline-none focus:border-[#1E2E8C] resize-none bg-white leading-relaxed"
              style={{ borderColor: '#C8D3EE', minHeight: '120px', color: '#0D1A4A' }}
              placeholder="Escribe tus notas sobre esta lección... (se guardan automáticamente)"
              value={content}
              onChange={(e) => handleChange(e.target.value)}
            />
            <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 text-xs" style={{ color: '#7A8AB0' }}>
              {saveState === 'saving' && <><Loader2 className="h-3 w-3 animate-spin" /> Guardando...</>}
              {saveState === 'saved' && <><CheckCheck className="h-3 w-3 text-emerald-500" /> Guardado</>}
              {saveState === 'idle' && content && <><Save className="h-3 w-3" /> Auto-guardado</>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
