import { useState, useRef, useEffect } from 'react'
import { UserPlus, Check, Trash2, ChevronDown, Users, Pencil } from 'lucide-react'
import { calcAge } from '../utils/ageUtils'

const AVATAR_COLORS = [
  'bg-indigo-500', 'bg-violet-500', 'bg-fuchsia-500', 'bg-rose-500',
  'bg-orange-500', 'bg-teal-500',   'bg-cyan-500',    'bg-emerald-500',
]

function colorForId(id) {
  let h = 0
  for (const c of id) h = (h << 5) - h + c.charCodeAt(0)
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length]
}

export function initials(user) {
  const f = user?.firstName?.[0] ?? ''
  const l = user?.lastName?.[0]  ?? ''
  return (f + l).toUpperCase() || '?'
}

export function Avatar({ user, size = 'md', ring = false }) {
  const sz = size === 'lg' ? 'w-10 h-10 text-sm' : size === 'sm' ? 'w-7 h-7 text-xs' : 'w-8 h-8 text-xs'
  return (
    <div className={`
      ${sz} rounded-full flex items-center justify-center font-bold text-white flex-shrink-0
      ${colorForId(user?.id ?? '')}
      ${ring ? 'ring-2 ring-white ring-offset-1' : ''}
    `}>
      {initials(user)}
    </div>
  )
}

export function UserSwitcher({ users, activeUser, onSwitch, onAddUser, onDeleteUser, onEditUser }) {
  const [open, setOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const ref = useRef()

  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
        setConfirmDelete(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const displayName = activeUser
    ? [activeUser.firstName, activeUser.lastName].filter(Boolean).join(' ') || 'Unnamed user'
    : 'No user'

  return (
    <div className="relative" ref={ref}>
      {/* Trigger */}
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 rounded-xl hover:bg-slate-100 px-2 py-1.5 transition-colors"
        title="Switch user"
      >
        {activeUser
          ? <Avatar user={activeUser} size="sm" />
          : <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center"><Users className="w-3.5 h-3.5 text-slate-500" /></div>
        }
        <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-24 truncate">
          {activeUser?.firstName || 'Users'}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50">
          <div className="px-4 py-3 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Switch profile</p>
          </div>

          <div className="py-1 max-h-72 overflow-y-auto">
            {users.map(user => {
              const isActive  = user.id === activeUser?.id
              const name      = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Unnamed user'
              const deleting  = confirmDelete === user.id

              return (
                <div
                  key={user.id}
                  className={`flex items-center gap-3 px-4 py-2.5 group ${isActive ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                >
                  <button
                    onClick={() => { onSwitch(user.id); setOpen(false) }}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left"
                  >
                    <Avatar user={user} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-semibold truncate ${isActive ? 'text-indigo-700' : 'text-slate-800'}`}>
                        {name}
                      </p>
                      {user.birthday && (
                        <p className="text-xs text-slate-400">
                          {calcAge(user.birthday)} yrs
                          {user.goal ? ` · ${user.goal.replace('_', ' ')}` : ''}
                        </p>
                      )}
                    </div>
                    {isActive && <Check className="w-4 h-4 text-indigo-500 flex-shrink-0" />}
                  </button>

                  {/* Edit / Delete */}
                  {deleting ? (
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => {
                          onDeleteUser(user.id)
                          setConfirmDelete(null)
                          setOpen(false)
                        }}
                        className="text-xs font-semibold text-red-600 hover:text-red-800 px-2 py-0.5 rounded bg-red-50 border border-red-200"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setConfirmDelete(null)}
                        className="text-xs text-slate-500 hover:text-slate-700 px-1.5 py-0.5"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <button
                        onClick={e => { e.stopPropagation(); onEditUser(user.id); setOpen(false) }}
                        className="p-1 rounded hover:bg-indigo-50"
                        title="Edit profile"
                      >
                        <Pencil className="w-3.5 h-3.5 text-slate-400 hover:text-indigo-500" />
                      </button>
                      {users.length > 1 && (
                        <button
                          onClick={e => { e.stopPropagation(); setConfirmDelete(user.id) }}
                          className="p-1 rounded hover:bg-red-50"
                          title="Remove user"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-slate-400 hover:text-red-500" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Add new user */}
          <div className="border-t border-slate-100 p-2">
            <button
              onClick={() => { onAddUser(); setOpen(false) }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-indigo-50 text-indigo-600 transition-colors"
            >
              <div className="w-7 h-7 rounded-full border-2 border-dashed border-indigo-300 flex items-center justify-center">
                <UserPlus className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm font-semibold">Add new user</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
