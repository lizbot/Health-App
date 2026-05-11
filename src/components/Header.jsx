import { Plus, Activity } from 'lucide-react'
import { HEALTH_GOALS } from '../data/testRecommendations'
import { calcAge } from '../utils/ageUtils'
import { UserSwitcher } from './UserSwitcher'

export function Header({ users, activeUser, onSwitch, onAddUser, onDeleteUser, onEditUser, onOpenProfile, onOpenImport }) {
  const goal = HEALTH_GOALS.find(g => g.id === activeUser?.goal)
  const firstName = activeUser?.firstName?.trim()
  const age = calcAge(activeUser?.birthday)

  return (
    <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">

        {/* Logo */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="font-bold text-slate-900 text-lg">HealthDash</span>
        </div>

        {/* Center: greeting + goal */}
        <div className="hidden sm:flex items-center gap-2 min-w-0">
          {firstName && (
            <span className="text-sm text-slate-500 flex-shrink-0">
              Hi, <span className="font-semibold text-slate-700">{firstName}</span>
              {age != null && <span className="text-slate-400"> · age {age}</span>}
            </span>
          )}
          {goal && firstName && <span className="text-slate-300">·</span>}
          {goal && (
            <button
              onClick={onOpenProfile}
              className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-lg px-3 py-1.5 transition-colors min-w-0"
            >
              <span className="flex-shrink-0">{goal.icon}</span>
              <span className="truncate">{goal.name}</span>
            </button>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <UserSwitcher
            users={users}
            activeUser={activeUser}
            onSwitch={onSwitch}
            onAddUser={onAddUser}
            onDeleteUser={onDeleteUser}
            onEditUser={onEditUser}
          />

          <button
            onClick={onOpenImport}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Import results</span>
            <span className="sm:hidden">Import</span>
          </button>
        </div>
      </div>
    </header>
  )
}
