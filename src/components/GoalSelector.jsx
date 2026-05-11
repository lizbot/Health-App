import { HEALTH_GOALS } from '../data/testRecommendations'

export function GoalSelector({ profile, onUpdate, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-1">Health goal & profile</h2>
        <p className="text-sm text-slate-500 mb-6">
          Personalises which tests are prioritised on your dashboard and sets gender-specific reference ranges.
        </p>

        {/* Gender & Age */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-600 mb-1">Biological sex</label>
            <select
              value={profile.gender}
              onChange={e => onUpdate({ ...profile, gender: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-600 mb-1">Age</label>
            <input
              type="number"
              value={profile.age}
              onChange={e => onUpdate({ ...profile, age: parseInt(e.target.value) || 0 })}
              min={16}
              max={120}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        </div>

        {/* Goal cards */}
        <label className="block text-xs font-medium text-slate-600 mb-2">Primary health goal</label>
        <div className="grid grid-cols-2 gap-3">
          {HEALTH_GOALS.map(goal => (
            <button
              key={goal.id}
              onClick={() => onUpdate({ ...profile, goal: goal.id })}
              className={`text-left rounded-xl border-2 p-4 transition-all ${
                profile.goal === goal.id
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="text-2xl mb-1">{goal.icon}</div>
              <div className="font-semibold text-sm text-slate-800">{goal.name}</div>
              <div className="text-xs text-slate-500 mt-0.5 leading-tight">{goal.description}</div>
            </button>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700"
          >
            Save settings
          </button>
        </div>
      </div>
    </div>
  )
}
