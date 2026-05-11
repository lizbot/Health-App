import { useState } from 'react'
import { X, User, Calendar } from 'lucide-react'
import { calcAge } from '../utils/ageUtils'
import { HEALTH_GOALS } from '../data/testRecommendations'

const EMPTY = { firstName: '', lastName: '', birthday: '', gender: 'female', goal: 'general' }

export function ProfileModal({ profile, onUpdate, onSave, onClose, isNew = false }) {
  const [draft, setDraft] = useState(isNew ? EMPTY : null)

  const current = isNew ? draft : profile

  function field(key, value) {
    if (isNew) {
      setDraft(d => ({ ...d, [key]: value }))
    } else {
      onUpdate({ ...profile, [key]: value })
    }
  }

  function handleSave() {
    if (isNew) onSave(draft)
    onClose()
  }

  const age = calcAge(current.birthday)
  const displayName = [current.firstName, current.lastName].filter(Boolean).join(' ') || null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
              <User className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                {isNew ? 'New profile' : (displayName ?? 'Your profile')}
              </h2>
              {!isNew && age != null && (
                <p className="text-xs text-slate-500">Age {age}</p>
              )}
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-6">

          {/* Personal info */}
          <section>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Personal info</h3>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">First name</label>
                <input
                  value={current.firstName || ''}
                  onChange={e => field('firstName', e.target.value)}
                  placeholder="Jane"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Last name</label>
                <input
                  value={current.lastName || ''}
                  onChange={e => field('lastName', e.target.value)}
                  placeholder="Smith"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Date of birth
                  </span>
                </label>
                <input
                  type="date"
                  value={current.birthday || ''}
                  onChange={e => field('birthday', e.target.value)}
                  max={new Date().toISOString().slice(0, 10)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
                {age != null && (
                  <p className="mt-1 text-xs text-indigo-600 font-medium">
                    Age {age} — ranges adjusted for your age group
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Biological sex</label>
                <select
                  value={current.gender || 'female'}
                  onChange={e => field('gender', e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
                <p className="mt-1 text-xs text-slate-400">Used for sex-specific reference ranges</p>
              </div>
            </div>
          </section>

          {/* Health goal */}
          <section>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Primary health goal</h3>
            <p className="text-xs text-slate-500 mb-3">
              Determines which tests are prioritised on your dashboard and in your "next tests" list.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {HEALTH_GOALS.map(goal => (
                <button
                  key={goal.id}
                  onClick={() => field('goal', goal.id)}
                  className={`text-left rounded-xl border-2 p-3.5 transition-all ${
                    current.goal === goal.id
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xl mb-1">{goal.icon}</div>
                  <div className="font-semibold text-sm text-slate-800 leading-tight">{goal.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5 leading-snug">{goal.description}</div>
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
          >
            {isNew ? 'Create profile' : 'Save profile'}
          </button>
        </div>
      </div>
    </div>
  )
}
