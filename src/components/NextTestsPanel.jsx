import { useState } from 'react'
import { ClipboardList, Star, ChevronDown, ChevronRight, Copy, Check } from 'lucide-react'

function groupByCategory(items) {
  const groups = {}
  for (const item of items) {
    const cat = item.marker.category
    if (!groups[cat]) groups[cat] = []
    groups[cat].push(item)
  }
  return groups
}

function buildDoctorList(goal, untested) {
  const priorityItems = untested.filter(c => goal.priority.includes(c.marker.id))
  const otherItems    = untested.filter(c => !goal.priority.includes(c.marker.id))

  const lines = [
    `Health goal: ${goal.name}`,
    `Tests to request at my next appointment (${untested.length} total)`,
    '',
  ]

  if (priorityItems.length) {
    lines.push('PRIORITY TESTS:')
    for (const c of priorityItems) {
      lines.push(`• ${c.marker.name} (${c.marker.category})`)
    }
    lines.push('')
  }

  if (otherItems.length) {
    const byCat = groupByCategory(otherItems)
    lines.push('OTHER RECOMMENDED TESTS:')
    for (const [cat, items] of Object.entries(byCat)) {
      lines.push(`  ${cat}:`)
      for (const c of items) lines.push(`    • ${c.marker.name}`)
    }
    lines.push('')
  }

  lines.push(`Source: ${goal.source}`)
  return lines.join('\n')
}

export function NextTestsPanel({ cards, goal }) {
  const [open, setOpen] = useState(true)
  const [copied, setCopied] = useState(false)

  if (!goal) return null

  const recommendedIds = goal.recommended ?? []
  const priorityIds    = goal.priority ?? []

  const untested = cards
    .filter(c => recommendedIds.includes(c.marker.id) && c.status === 'missing')
    .sort((a, b) => {
      const ap = priorityIds.includes(a.marker.id) ? 0 : 1
      const bp = priorityIds.includes(b.marker.id) ? 0 : 1
      return ap - bp || a.marker.category.localeCompare(b.marker.category)
    })

  if (untested.length === 0) return null

  const priorityUntested = untested.filter(c => priorityIds.includes(c.marker.id))
  const otherUntested    = untested.filter(c => !priorityIds.includes(c.marker.id))
  const byCategoryOther  = groupByCategory(otherUntested)

  async function copyList() {
    try {
      await navigator.clipboard.writeText(buildDoctorList(goal, untested))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* clipboard unavailable */ }
  }

  return (
    <div className="mb-6 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center flex-shrink-0">
            <ClipboardList className="w-4 h-4 text-violet-600" />
          </div>
          <div className="text-left">
            <p className="text-sm font-bold text-slate-800">
              Tests to request at your next visit
              <span className="ml-2 px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold">
                {untested.length}
              </span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {priorityUntested.length > 0
                ? `${priorityUntested.length} priority · ${otherUntested.length} additional · `
                : ''}
              Based on your <span className="font-medium">{goal.name}</span> goal
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={e => { e.stopPropagation(); copyList() }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
            title="Copy list for doctor visit"
          >
            {copied
              ? <><Check className="w-3.5 h-3.5 text-emerald-600" /><span className="text-emerald-600">Copied!</span></>
              : <><Copy className="w-3.5 h-3.5" />Copy for doctor</>
            }
          </button>
          {open
            ? <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
            : <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
          }
        </div>
      </button>

      {open && (
        <div className="px-5 pb-5 border-t border-slate-100 pt-4 space-y-5">

          {/* Priority tests */}
          {priorityUntested.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Priority</span>
                <span className="text-xs text-slate-400">— highest clinical value for your goal</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {priorityUntested.map(({ marker }) => (
                  <div
                    key={marker.id}
                    className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3"
                  >
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 leading-tight">{marker.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{marker.category}</p>
                      <p className="text-xs text-slate-600 mt-1 leading-snug line-clamp-2">{marker.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Other tests grouped by category */}
          {otherUntested.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                Additional recommended tests
              </p>
              <div className="space-y-3">
                {Object.entries(byCategoryOther).map(([category, items]) => (
                  <div key={category}>
                    <p className="text-xs font-semibold text-slate-400 mb-1.5">{category}</p>
                    <div className="flex flex-wrap gap-2">
                      {items.map(({ marker }) => (
                        <div
                          key={marker.id}
                          className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5"
                        >
                          <span className="text-xs font-medium text-slate-700">{marker.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Guideline note */}
          <p className="text-xs text-slate-400 italic border-t border-slate-100 pt-3">
            Panel based on: {goal.source}
          </p>
        </div>
      )}
    </div>
  )
}
