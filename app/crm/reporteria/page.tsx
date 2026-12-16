'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { getAllRunsWithSteps } from '@/lib/supabase/bitacora';
import { getAllDeals, getAllCompanies, type Deal, type Company } from '@/lib/supabase/crm';
import {
  ArrowLeft, CheckCircle2, Clock, AlertCircle, BarChart3,
  TrendingUp, ListChecks, BookMarked, Building2, Loader2,
  ChevronRight, Circle,
} from 'lucide-react';
import type { ProcessRun, ProcessTemplate } from '@/lib/supabase/bitacora';

const C = {
  primary: '#1E2E8C', accent: '#FE6E02', bg: '#F8F7FF',
  white: '#fff', border: '#C8D3EE', text: '#0D1A4A',
  muted: '#7A8AB0', lightBg: '#EBF0FF',
};

type RunRow = ProcessRun & {
  steps_total: number;
  steps_done: number;
  last_entry: string | null;
};

function pct(done: number, total: number) {
  return total > 0 ? Math.round((done / total) * 100) : 0;
}

function ProgressBar({ done, total, height = 6 }: { done: number; total: number; height?: number }) {
  const p = pct(done, total);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 rounded-full" style={{ height, background: C.border }}>
        <div className="rounded-full transition-all" style={{ width: `${p}%`, height, background: p === 100 ? '#10B981' : p > 50 ? C.accent : '#F59E0B' }} />
      </div>
      <span className="text-xs font-semibold tabular-nums" style={{ color: C.muted, minWidth: 36 }}>{p}%</span>
    </div>
  );
}

function StatusBadge({ status }: { status: ProcessRun['status'] }) {
  if (status === 'completed') return <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">Completado</span>;
  if (status === 'cancelled') return <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-500">Cancelado</span>;
  return <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">Activo</span>;
}

function StatCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: number | string; sub?: string; color: string }) {
  return (
    <div className="rounded-xl border bg-white p-4" style={{ borderColor: C.border }}>
      <div className="flex items-center gap-3 mb-3">
        <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ background: `${color}18` }}>
          <div style={{ color }}>{icon}</div>
        </div>
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: C.muted }}>{label}</p>
      </div>
      <p className="text-3xl font-bold" style={{ color: C.text }}>{value}</p>
      {sub && <p className="text-xs mt-1" style={{ color: C.muted }}>{sub}</p>}
    </div>
  );
}

export default function ReporteriaPage() {
  const [runs, setRuns] = useState<RunRow[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'' | 'active' | 'completed' | 'cancelled'>('');

  const load = useCallback(async () => {
    setLoading(true);
    const [r, d, c] = await Promise.all([getAllRunsWithSteps(), getAllDeals(), getAllCompanies()]);
    setRuns(r as RunRow[]); setDeals(d); setCompanies(c);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const getCompanyForRun = (run: RunRow): Company | null => {
    const deal = deals.find(d => d.id === run.deal_id);
    if (!deal?.company_id) return null;
    return companies.find(c => c.id === deal.company_id) ?? null;
  };

  const getDealForRun = (run: RunRow): Deal | null =>
    deals.find(d => d.id === run.deal_id) ?? null;

  // Stats
  const activos = runs.filter(r => r.status === 'active');
  const completados = runs.filter(r => r.status === 'completed');
  const totalStepsPending = activos.reduce((sum, r) => sum + (r.steps_total - r.steps_done), 0);
  const avgProgress = activos.length > 0
    ? Math.round(activos.reduce((sum, r) => sum + pct(r.steps_done, r.steps_total), 0) / activos.length)
    : 0;

  // Atrasados: activos con 0 pasos completados y creados hace más de 3 días
  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
  const atrasados = activos.filter(r => r.steps_done === 0 && r.created_at < threeDaysAgo);

  const filtered = filterStatus ? runs.filter(r => r.status === filterStatus) : runs;

  return (
    <div className="min-h-screen" style={{ background: C.bg }}>
      {/* Topbar */}
      <div className="border-b bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-10" style={{ borderColor: C.border }}>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ background: C.lightBg }}>
            <BarChart3 className="h-4 w-4" style={{ color: C.primary }} />
          </div>
          <div>
            <div className="text-sm font-bold text-[#0D1A4A]">REPORTERÍA</div>
            <div className="text-xs" style={{ color: C.accent }}>Estado en tiempo real</div>
          </div>
        </div>
        <Link href="/crm" className="flex items-center gap-1.5 text-sm text-[#7A8AB0] hover:text-[#1E2E8C] transition-colors">
          <ArrowLeft className="h-4 w-4" /> Volver al CRM
        </Link>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">

        {loading ? (
          <div className="p-16 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-[#7A8AB0]" /></div>
        ) : (
          <>
            {/* KPI cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard icon={<Clock className="h-4 w-4" />} label="Activos" value={activos.length} sub={`${avgProgress}% avance prom.`} color="#F59E0B" />
              <StatCard icon={<CheckCircle2 className="h-4 w-4" />} label="Completados" value={completados.length} sub="histórico total" color="#10B981" />
              <StatCard icon={<ListChecks className="h-4 w-4" />} label="Tareas pendientes" value={totalStepsPending} sub="en procesos activos" color={C.primary} />
              <StatCard icon={<AlertCircle className="h-4 w-4" />} label="Sin avance +3d" value={atrasados.length} sub="requieren atención" color="#DC2626" />
            </div>

            {/* Alerta de procesos sin avance */}
            {atrasados.length > 0 && (
              <div className="rounded-xl border p-4 flex items-start gap-3" style={{ background: '#FEF2F2', borderColor: '#FECACA' }}>
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-700">Procesos sin actividad</p>
                  <p className="text-xs text-red-500 mt-0.5">
                    {atrasados.map(r => r.title).join(' · ')} — llevan más de 3 días sin completar ningún paso.
                  </p>
                </div>
              </div>
            )}

            {/* Barra de progreso global activos */}
            {activos.length > 0 && (
              <div className="rounded-xl border bg-white p-5" style={{ borderColor: C.border }}>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-bold text-[#0D1A4A]">Avance global — procesos activos</p>
                  <span className="text-sm font-bold" style={{ color: C.accent }}>{avgProgress}%</span>
                </div>
                <div className="space-y-3">
                  {activos.map(run => {
                    const company = getCompanyForRun(run);
                    return (
                      <div key={run.id}>
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xs font-medium text-[#0D1A4A] truncate max-w-[200px]">{run.title}</span>
                            {company && <span className="text-xs text-[#7A8AB0] truncate hidden sm:inline">· {company.name}</span>}
                          </div>
                          <span className="text-xs text-[#7A8AB0] shrink-0 ml-2">{run.steps_done}/{run.steps_total} pasos</span>
                        </div>
                        <ProgressBar done={run.steps_done} total={run.steps_total} height={6} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tabla de todos los procesos */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-[#0D1A4A]">Todos los procesos</h3>
                <div className="flex gap-1.5">
                  {([['', 'Todos'], ['active', 'Activos'], ['completed', 'Completados']] as const).map(([v, label]) => (
                    <button
                      key={v}
                      onClick={() => setFilterStatus(v)}
                      className="text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors"
                      style={filterStatus === v
                        ? { background: C.lightBg, color: C.primary, borderColor: `${C.primary}40` }
                        : { background: 'transparent', color: C.muted, borderColor: C.border }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="rounded-xl border border-dashed p-10 text-center" style={{ borderColor: C.border }}>
                  <BarChart3 className="h-8 w-8 mx-auto mb-2 text-[#C8D3EE]" />
                  <p className="text-sm text-[#7A8AB0]">No hay procesos aún. Inicia uno desde un deal.</p>
                  <Link href="/crm/deals" className="mt-2 inline-block text-sm font-semibold text-[#1E2E8C] hover:underline">
                    Ir a Oportunidades →
                  </Link>
                </div>
              ) : (
                <div className="rounded-xl border bg-white overflow-hidden" style={{ borderColor: C.border }}>
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b" style={{ borderColor: C.border, background: C.bg }}>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold uppercase tracking-wide" style={{ color: C.muted }}>Proceso</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold uppercase tracking-wide hidden sm:table-cell" style={{ color: C.muted }}>Empresa</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold uppercase tracking-wide" style={{ color: C.muted }}>Progreso</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold uppercase tracking-wide" style={{ color: C.muted }}>Estado</th>
                        <th className="text-left px-4 py-2.5 text-xs font-semibold uppercase tracking-wide hidden md:table-cell" style={{ color: C.muted }}>Última nota</th>
                        <th className="w-8"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((run, i) => {
                        const company = getCompanyForRun(run);
                        const template = run.template as ProcessTemplate | null;
                        const isLast = i === filtered.length - 1;
                        return (
                          <tr
                            key={run.id}
                            className="hover:bg-[#F8F7FF] transition-colors cursor-pointer"
                            style={{ borderBottom: isLast ? 'none' : `1px solid ${C.border}` }}
                            onClick={() => window.open(`/crm/bitacora`, '_self')}
                          >
                            <td className="px-4 py-3">
                              <p className="font-medium text-[#0D1A4A] truncate max-w-[180px]">{run.title}</p>
                              <p className="text-xs mt-0.5" style={{ color: C.muted }}>{template?.category ?? 'Sin categoría'}</p>
                            </td>
                            <td className="px-4 py-3 hidden sm:table-cell">
                              {company ? (
                                <div className="flex items-center gap-1.5">
                                  <Building2 className="h-3.5 w-3.5 shrink-0" style={{ color: C.muted }} />
                                  <span className="text-xs truncate max-w-[120px]" style={{ color: C.text }}>{company.name}</span>
                                </div>
                              ) : (
                                <span className="text-xs" style={{ color: C.muted }}>—</span>
                              )}
                            </td>
                            <td className="px-4 py-3 min-w-[120px]">
                              {run.steps_total > 0 ? (
                                <ProgressBar done={run.steps_done} total={run.steps_total} height={5} />
                              ) : (
                                <span className="text-xs" style={{ color: C.muted }}>Sin pasos</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge status={run.status} />
                            </td>
                            <td className="px-4 py-3 hidden md:table-cell">
                              <span className="text-xs" style={{ color: C.muted }}>
                                {run.last_entry
                                  ? new Date(run.last_entry).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' })
                                  : 'Sin notas'}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <ChevronRight className="h-4 w-4" style={{ color: C.border }} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Resumen por empresa */}
            {companies.length > 0 && runs.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-[#0D1A4A] mb-3">Actividad por empresa</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {companies.map(company => {
                    const compDeals = deals.filter(d => d.company_id === company.id).map(d => d.id);
                    const compRuns = runs.filter(r => compDeals.includes(r.deal_id ?? ''));
                    if (compRuns.length === 0) return null;
                    const activeRuns = compRuns.filter(r => r.status === 'active');
                    const totalValue = deals.filter(d => d.company_id === company.id).reduce((s, d) => s + Number(d.value), 0);
                    return (
                      <div key={company.id} className="rounded-xl border bg-white p-4" style={{ borderColor: C.border }}>
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="text-sm font-bold text-[#0D1A4A]">{company.name}</p>
                            <p className="text-xs mt-0.5" style={{ color: C.muted }}>${totalValue.toLocaleString('es-CL')} en deals</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-semibold" style={{ color: C.primary }}>{activeRuns.length} activo{activeRuns.length !== 1 ? 's' : ''}</p>
                            <p className="text-xs" style={{ color: C.muted }}>{compRuns.length} total</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          {compRuns.slice(0, 3).map(r => (
                            <div key={r.id} className="flex items-center gap-2">
                              <div className="shrink-0">
                                {r.status === 'completed' ? <CheckCircle2 className="h-3 w-3 text-emerald-500" /> : r.status === 'cancelled' ? <AlertCircle className="h-3 w-3 text-red-400" /> : <Circle className="h-3 w-3 text-amber-500" />}
                              </div>
                              <span className="text-xs truncate flex-1" style={{ color: C.text }}>{r.title}</span>
                              <span className="text-xs shrink-0 font-semibold tabular-nums" style={{ color: C.muted }}>{pct(r.steps_done, r.steps_total)}%</span>
                            </div>
                          ))}
                          {compRuns.length > 3 && <p className="text-xs" style={{ color: C.muted }}>+{compRuns.length - 3} más</p>}
                        </div>
                      </div>
                    );
                  }).filter(Boolean)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
