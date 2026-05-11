import { TrendingUp, TrendingDown, Minus, FileText, AlertCircle } from 'lucide-react'
import { StatusBadge } from './StatusBadge'
import { STATUS_COLOR } from '../data/referenceRanges'

function TrendIcon({ history }) {
  if (!history || history.length < 2) return null
  const delta = history[0].value - history[1].value
  if (Math.abs(delta) < 0.001) return <Minus className="w-3 h-3 text-slate-400" />
  return delta > 0
    ? <TrendingUp className="w-3 h-3 text-slate-500" />
    : <TrendingDown className="w-3 h-3 text-slate-500" />
}

export function MetricCard({ marker, latest, status, history, isRecommended, onClick }) {
  const c = STATUS_COLOR[status] || STATUS_COLOR.missing

  const borderClass = status === 'missing'
    ? 'border-dashed border-2 border-slate-200'
    : `border-l-4 ${c.border}`

  return (
    <button
      onClick={onClick}
      className={`
        group w-full text-left rounded-xl bg-white shadow-sm hover:shadow-md
        transition-all duration-150 p-4 ${borderClass}
        ${status !== 'missing' ? c.bg : 'bg-white'}
        ${isRecommended ? 'ring-1 ring-slate-200' : ''}
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="text-sm font-semibold text-slate-800 leading-tight">
          {marker.name}
        </span>
        <StatusBadge status={status} />
      </div>

      {/* Value */}
      {latest ? (
        <div className="flex items-baseline gap-1.5">
          <span className={`text-2xl font-bold tabular-nums ${c.text}`}>
            {typeof latest.value === 'number'
              ? latest.value % 1 === 0 ? latest.value : latest.value.toFixed(1)
              : latest.value}
          </span>
          <span className="text-xs text-slate-500">{latest.unit || marker.unit}</span>
          <TrendIcon history={history} />
        </div>
      ) : (
        <div className="flex items-center gap-1.5 mt-1">
          <AlertCircle className="w-4 h-4 text-slate-300" />
          <span className="text-sm text-slate-400">Not tested yet</span>
        </div>
      )}

      {/* Meta */}
      <div className="mt-2 flex items-center justify-between">
        {latest ? (
          <>
            <span className="text-xs text-slate-400">{latest.date}</span>
            <span className="flex items-center gap-1 text-xs text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
              <FileText className="w-3 h-3" />
              View source
            </span>
          </>
        ) : (
          <span className="text-xs text-slate-300">{marker.category}</span>
        )}
      </div>

      {/* Reference range */}
      {latest?.referenceRange && (
        <div className="mt-1.5 text-xs text-slate-400">
          Ref: {latest.referenceRange}
        </div>
      )}

      {/* History count */}
      {history && history.length > 1 && (
        <div className="mt-1 text-xs text-slate-400">
          {history.length} readings
        </div>
      )}
    </button>
  )
}
