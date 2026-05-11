import { useState } from 'react'
import { ChevronDown, ChevronRight, Star } from 'lucide-react'
import { MetricCard } from './MetricCard'
import { CATEGORIES } from '../data/referenceRanges'

function CategorySection({ category, cards, recommendedIds, priorityIds, onCardClick, historyFor, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen)
  const catCards = cards.filter(c => c.marker.category === category)
  if (catCards.length === 0) return null

  const recommended = catCards.filter(c => recommendedIds.includes(c.marker.id))
  const other       = catCards.filter(c => !recommendedIds.includes(c.marker.id))

  // Sort: priority first, then recommended, then others; within each, tested before missing
  const sorted = [
    ...recommended.filter(c => priorityIds.includes(c.marker.id)).sort((a,b) => a.status === 'missing' ? 1 : -1),
    ...recommended.filter(c => !priorityIds.includes(c.marker.id)).sort((a,b) => a.status === 'missing' ? 1 : -1),
    ...other.sort((a,b) => a.status === 'missing' ? 1 : -1),
  ]

  const abnormal = catCards.filter(c => ['abnormal','critical','borderline'].includes(c.status)).length
  const tested   = catCards.filter(c => c.status !== 'missing').length

  return (
    <section className="mb-8">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 mb-3 group w-full text-left"
      >
        {open
          ? <ChevronDown className="w-4 h-4 text-slate-400" />
          : <ChevronRight className="w-4 h-4 text-slate-400" />
        }
        <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">{category}</h2>
        <div className="flex items-center gap-2 ml-2">
          <span className="text-xs text-slate-400">{tested}/{catCards.length} tested</span>
          {abnormal > 0 && (
            <span className="px-1.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">
              {abnormal} flag{abnormal > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </button>

      {open && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {sorted.map(({ marker, latest, status }) => (
            <div key={marker.id} className="relative">
              {priorityIds.includes(marker.id) && (
                <div className="absolute -top-1 -right-1 z-10">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                </div>
              )}
              <MetricCard
                marker={marker}
                latest={latest}
                status={status}
                history={historyFor(marker.id)}
                isRecommended={recommendedIds.includes(marker.id)}
                onClick={() => onCardClick({ marker, latest, status })}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export function Dashboard({ cards, goal, historyFor, onCardClick }) {
  const recommendedIds = goal?.recommended ?? []
  const priorityIds    = goal?.priority ?? []

  // Which categories have at least one recommended test
  const activeCategories = CATEGORIES.filter(cat =>
    cards.some(c => c.marker.category === cat && recommendedIds.includes(c.marker.id))
  )
  const otherCategories = CATEGORIES.filter(cat =>
    !activeCategories.includes(cat) &&
    cards.some(c => c.marker.category === cat)
  )

  return (
    <div>
      {/* Goal-recommended sections first */}
      {activeCategories.map((cat, i) => (
        <CategorySection
          key={cat}
          category={cat}
          cards={cards}
          recommendedIds={recommendedIds}
          priorityIds={priorityIds}
          historyFor={historyFor}
          onCardClick={onCardClick}
          defaultOpen={i < 3}
        />
      ))}

      {/* Other sections */}
      {otherCategories.length > 0 && (
        <div>
          <div className="border-t border-slate-100 my-6" />
          <p className="text-xs text-slate-400 mb-4 uppercase tracking-wider font-medium">Other markers</p>
          {otherCategories.map(cat => (
            <CategorySection
              key={cat}
              category={cat}
              cards={cards}
              recommendedIds={recommendedIds}
              priorityIds={priorityIds}
              historyFor={historyFor}
              onCardClick={onCardClick}
              defaultOpen={false}
            />
          ))}
        </div>
      )}
    </div>
  )
}
