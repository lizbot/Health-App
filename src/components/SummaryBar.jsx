import { STATUS_COLOR } from '../data/referenceRanges'

const BUCKETS = [
  { key: 'optimal',    label: 'Optimal' },
  { key: 'normal',     label: 'Normal' },
  { key: 'borderline', label: 'Borderline' },
  { key: 'abnormal',   label: 'Abnormal' },
  { key: 'missing',    label: 'Not tested' },
]

export function SummaryBar({ cards, recommendedIds }) {
  const recommended = cards.filter(c => recommendedIds.includes(c.marker.id))
  const counts = Object.fromEntries(BUCKETS.map(b => [b.key, 0]))
  for (const c of recommended) {
    if (counts[c.status] !== undefined) counts[c.status]++
  }

  const tested = recommended.filter(c => c.status !== 'missing').length
  const total  = recommended.length

  return (
    <div className="bg-white border border-slate-100 rounded-xl p-4 mb-6 flex flex-wrap items-center gap-4">
      <div className="flex-1 min-w-40">
        <div className="text-2xl font-bold text-slate-900">
          {tested}<span className="text-slate-400 font-normal text-lg">/{total}</span>
        </div>
        <div className="text-xs text-slate-500 mt-0.5">recommended tests completed</div>
      </div>

      <div className="flex flex-wrap gap-3">
        {BUCKETS.filter(b => counts[b.key] > 0).map(b => {
          const c = STATUS_COLOR[b.key]
          return (
            <div key={b.key} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${c.bg}`}>
              <span className={`w-2 h-2 rounded-full ${c.dot}`} />
              <span className={`text-xs font-semibold ${c.text}`}>{counts[b.key]} {b.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
