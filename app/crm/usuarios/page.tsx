'use client'

import { useEffect, useState } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { Users, LayoutGrid, List, Pencil, Check, X } from 'lucide-react'

type UserProfile = {
  id: string
  full_name: string
  email: string
  role: string
  avatar_url?: string
}

const ROLES = ['superadmin', 'admin', 'ejecutivo', 'vendedor', 'instructor', 'student']

const roleBadge: Record<string, { label: string; color: string; bg: string }> = {
  superadmin: { label: 'Superadmin', color: '#1E2E8C', bg: '#EBF0FF' },
  admin:      { label: 'Admin',      color: '#1E2E8C', bg: '#EBF0FF' },
  ejecutivo:  { label: 'Ejecutivo',  color: '#B45309', bg: '#FEF3C7' },
  vendedor:   { label: 'Vendedor',   color: '#166534', bg: '#DCFCE7' },
  instructor: { label: 'Instructor', color: '#111298', bg: '#E8E8FF' },
  student:    { label: 'Alumno',     color: '#374151', bg: '#F3F4F6' },
}

function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  return (
    <div
      style={{
        width: size, height: size, borderRadius: '50%',
        background: '#1E2E8C', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.36, fontWeight: 700, flexShrink: 0,
      }}
    >
      {initials}
    </div>
  )
}

export default function UsuariosPage() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [view, setView] = useState<'lista' | 'organigrama'>('lista')
  const [editing, setEditing] = useState<string | null>(null)
  const [editRole, setEditRole] = useState('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  async function loadUsers() {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, role')
      .order('full_name')

    if (!data) return

    // Get emails from auth.users via RPC or fallback
    const { data: authUsers } = await supabase.rpc('get_users_with_email').catch(() => ({ data: null }))
    const emailMap: Record<string, string> = {}
    if (authUsers) {
      for (const u of authUsers) emailMap[u.id] = u.email
    }

    setUsers(data.map(u => ({ ...u, email: emailMap[u.id] || '' })))
  }

  useEffect(() => { loadUsers() }, [])

  async function saveRole(userId: string) {
    setSaving(true)
    const { error } = await supabase.from('profiles').update({ role: editRole }).eq('id', userId)
    if (!error) {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: editRole } : u))
      showToast('Rol actualizado')
    }
    setEditing(null)
    setSaving(false)
  }

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 2500)
  }

  // Org chart hierarchy
  const admins = users.filter(u => u.role === 'admin' || u.role === 'superadmin')
  const makarena = users.find(u => u.email?.includes('m.martinez') || u.full_name?.includes('Makarena'))
  const barbara = users.find(u => u.email?.includes('admingestion') || u.full_name?.includes('Bárbara') || u.full_name?.includes('Barbara'))
  const daniela = users.find(u => u.email?.includes('administracion@') || u.full_name?.includes('Daniela'))
  const cristel = users.find(u => u.email?.includes('capacitacion') || u.full_name?.includes('Cristel'))
  const israel = users.find(u => u.email?.includes('gestioncomercial') || u.full_name?.includes('Israel'))
  const others = users.filter(u => !['admin', 'superadmin', 'ejecutivo'].includes(u.role))

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-[#1E2E8C]" />
          <div>
            <h1 className="text-2xl font-bold text-[#0D1A4A]">Gestión de Usuarios</h1>
            <p className="text-sm text-[#7A8AB0]">{users.length} usuarios registrados</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setView('lista')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              view === 'lista' ? 'bg-[#1E2E8C] text-white' : 'bg-white border border-[#C8D3EE] text-[#1E2E8C]'
            }`}
          >
            <List className="h-4 w-4" /> Lista
          </button>
          <button
            onClick={() => setView('organigrama')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              view === 'organigrama' ? 'bg-[#1E2E8C] text-white' : 'bg-white border border-[#C8D3EE] text-[#1E2E8C]'
            }`}
          >
            <LayoutGrid className="h-4 w-4" /> Organigrama
          </button>
        </div>
      </div>

      {/* LIST VIEW */}
      {view === 'lista' && (
        <div className="bg-white rounded-xl border border-[#C8D3EE] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#F8F7FF] border-b border-[#C8D3EE]">
                <th className="text-left px-4 py-3 text-[#7A8AB0] font-medium">Usuario</th>
                <th className="text-left px-4 py-3 text-[#7A8AB0] font-medium">Correo</th>
                <th className="text-left px-4 py-3 text-[#7A8AB0] font-medium">Rol</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F1FC]">
              {users.map(user => {
                const badge = roleBadge[user.role] || roleBadge.student
                return (
                  <tr key={user.id} className="hover:bg-[#F8F7FF] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={user.full_name || '?'} />
                        <span className="font-medium text-[#0D1A4A]">{user.full_name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#7A8AB0]">{user.email || '—'}</td>
                    <td className="px-4 py-3">
                      {editing === user.id ? (
                        <select
                          value={editRole}
                          onChange={e => setEditRole(e.target.value)}
                          className="border border-[#C8D3EE] rounded px-2 py-1 text-sm text-[#0D1A4A] bg-white"
                        >
                          {ROLES.map(r => (
                            <option key={r} value={r}>{roleBadge[r]?.label || r}</option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className="px-2 py-0.5 rounded-full text-xs font-semibold"
                          style={{ color: badge.color, background: badge.bg }}
                        >
                          {badge.label}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editing === user.id ? (
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => saveRole(user.id)}
                            disabled={saving}
                            className="p-1 rounded bg-green-600 text-white hover:bg-green-700"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setEditing(null)}
                            className="p-1 rounded bg-gray-200 text-gray-600 hover:bg-gray-300"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setEditing(user.id); setEditRole(user.role) }}
                          className="p-1.5 rounded hover:bg-[#EBF0FF] text-[#7A8AB0] hover:text-[#1E2E8C] transition-colors ml-auto flex"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ORG CHART VIEW */}
      {view === 'organigrama' && (
        <div className="bg-white rounded-xl border border-[#C8D3EE] p-8">
          <div className="flex flex-col items-center gap-6">

            {/* Top level admins */}
            <div className="flex gap-6 justify-center flex-wrap">
              {admins.map(u => <OrgCard key={u.id} user={u} />)}
            </div>

            {/* Connector */}
            {makarena && (
              <>
                <div className="w-px h-6 bg-[#C8D3EE]" />
                {/* Makarena */}
                <OrgCard user={makarena} highlight />

                <div className="w-px h-6 bg-[#C8D3EE]" />

                {/* Barbara + Israel level */}
                <div className="flex gap-10 justify-center items-start flex-wrap">
                  {barbara && (
                    <div className="flex flex-col items-center gap-4">
                      <OrgCard user={barbara} />
                      <div className="w-px h-5 bg-[#C8D3EE]" />
                      {/* Under barbara */}
                      <div className="flex gap-6 flex-wrap justify-center">
                        {daniela && <OrgCard key={daniela.id} user={daniela} indent />}
                        {cristel && <OrgCard key={cristel.id} user={cristel} indent />}
                      </div>
                    </div>
                  )}
                  {israel && <OrgCard user={israel} />}
                </div>
              </>
            )}

            {/* Others (instructors, students) */}
            {others.length > 0 && (
              <div className="mt-4 border-t border-[#F3F1FC] pt-4 w-full">
                <p className="text-xs text-[#7A8AB0] mb-3 text-center">Otros usuarios</p>
                <div className="flex gap-4 flex-wrap justify-center">
                  {others.map(u => <OrgCard key={u.id} user={u} />)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function OrgCard({ user, highlight, indent }: { user: UserProfile; highlight?: boolean; indent?: boolean }) {
  const badge = roleBadge[user.role] || roleBadge.student
  return (
    <div
      className="flex flex-col items-center gap-2 p-3 rounded-xl border transition-shadow hover:shadow-md"
      style={{
        borderColor: highlight ? '#1E2E8C' : '#C8D3EE',
        background: highlight ? '#EBF0FF' : '#fff',
        minWidth: 120,
      }}
    >
      <Avatar name={user.full_name || '?'} size={indent ? 32 : 40} />
      <div className="text-center">
        <p className="text-xs font-semibold text-[#0D1A4A] leading-tight">{user.full_name}</p>
        <span
          className="mt-1 inline-block px-1.5 py-0.5 rounded-full text-[10px] font-semibold"
          style={{ color: badge.color, background: badge.bg }}
        >
          {badge.label}
        </span>
      </div>
    </div>
  )
}
