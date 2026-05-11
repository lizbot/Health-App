import { STATUS_COLOR, STATUS_LABEL } from '../data/referenceRanges'

export function StatusBadge({ status, size = 'sm' }) {
  const c = STATUS_COLOR[status] || STATUS_COLOR.missing
  const padding = size === 'lg' ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs'
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${padding} ${c.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {STATUS_LABEL[status]}
    </span>
  )
}
