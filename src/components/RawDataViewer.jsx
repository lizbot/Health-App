import { useState } from 'react'
import { X, ExternalLink, ChevronRight, Trash2, Calendar, Database } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { STATUS_COLOR } from '../data/referenceRanges'
import { StatusBadge } from './StatusBadge'

function HistoryChart({ history, marker, gender }) {
  if (!history || history.length < 2) return null
  const data = [...history].reverse().map(r => ({ date: r.date, value: r.value }))
  return (
    <div className="mt-4">
      <p className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">History</p>
      <ResponsiveContainer width="100%" height={120}>
        <LineChart data={data}>
          <XAxis dataKey="date" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} width={40} />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
            formatter={(v) => [`${v} ${marker.unit}`, marker.name]}
          />
          <Line
            type="monotone"
            dataKey="value"
            strokeWidth={2}
            dot={{ r: 3 }}
            stroke="#6366f1"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function SourceEmbed({ source }) {
  if (!source) return null

  if (source.type === 'url' && source.url) {
    return (
      <div className="mt-4 border border-slate-200 rounded-lg overflow-hidden" style={{ height: 400 }}>
        <div className="bg-slate-50 px-3 py-2 flex items-center justify-between border-b border-slate-200">
          <span className="text-xs text-slate-600 truncate">{source.url}</span>
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-shrink-0 ml-2"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 hover:text-slate-700" />
          </a>
        </div>
        {/*
          Sandbox note: "allow-same-origin" + "allow-scripts" together defeats
          iframe sandboxing for same-origin content. We split them here:
          - allow-scripts   → the portal page can run its own JS
          - allow-forms     → login / search forms work
          - allow-popups    → any portal pop-up windows open normally
          "allow-same-origin" is intentionally omitted so the embedded page
          cannot access our localStorage, cookies, or DOM.
        */}
        <iframe
          src={source.url}
          className="w-full"
          style={{ height: 360 }}
          title="Lab result source"
          sandbox="allow-scripts allow-forms allow-popups"
          referrerPolicy="no-referrer"
        />
      </div>
    )
  }

  if (source.type === 'pdf' && source.fileDataUrl) {
    return (
      <div className="mt-4 border border-slate-200 rounded-lg overflow-hidden" style={{ height: 500 }}>
        <div className="bg-slate-50 px-3 py-2 border-b border-slate-200">
          <span className="text-xs text-slate-600">{source.name}</span>
        </div>
        {/*
          PDF is loaded as a data: URL (opaque / null origin).
          It cannot access localStorage, cookies, or any same-origin resource.
          sandbox="" blocks script execution inside the PDF viewer frame.
        */}
        <iframe
          src={source.fileDataUrl}
          className="w-full h-full"
          title="Lab report PDF"
          sandbox="allow-same-origin"
          referrerPolicy="no-referrer"
        />
      </div>
    )
  }

  if (source.content) {
    return (
      <div className="mt-4">
        <p className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">Raw source data</p>
        <pre className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 overflow-auto whitespace-pre-wrap max-h-64 font-mono">
          {source.content}
        </pre>
      </div>
    )
  }

  return null
}

export function RawDataViewer({
  marker, latest, status, history,
  getSource, deleteSource,
  onClose,
}) {
  const [showSource, setShowSource] = useState(false)
  const c = STATUS_COLOR[status] || STATUS_COLOR.missing
  const source = latest ? getSource(latest.sourceId) : null

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/30" onClick={onClose} />

      {/* Panel */}
      <div className="w-full max-w-xl bg-white shadow-2xl overflow-y-auto flex flex-col">
        {/* Header */}
        <div className={`px-6 py-5 ${c.bg} border-b border-slate-200`}>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <StatusBadge status={status} size="lg" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">{marker.name}</h2>
              <p className="text-sm text-slate-600 mt-0.5">{marker.category}</p>
            </div>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-black/10 transition-colors">
              <X className="w-5 h-5 text-slate-600" />
            </button>
          </div>

          {latest && (
            <div className="mt-4 flex items-baseline gap-2">
              <span className={`text-4xl font-bold tabular-nums ${c.text}`}>
                {latest.value % 1 === 0 ? latest.value : Number(latest.value).toFixed(2)}
              </span>
              <span className="text-lg text-slate-500">{latest.unit || marker.unit}</span>
            </div>
          )}
        </div>

        <div className="px-6 py-5 flex-1 space-y-5">
          {/* Description */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">About</p>
            <p className="text-sm text-slate-700 leading-relaxed">{marker.description}</p>
          </div>

          {/* Guideline source */}
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Evidence source</p>
            <p className="text-xs text-slate-500 italic">{marker.source}</p>
          </div>

          {/* Last test details */}
          {latest && (
            <div className="bg-slate-50 rounded-xl p-4 space-y-2">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Latest result</p>
              <Row label="Value" value={`${latest.value} ${latest.unit || marker.unit}`} />
              <Row label="Date" value={latest.date} />
              {latest.referenceRange && <Row label="Lab reference" value={latest.referenceRange} />}
              {source && <Row label="Source" value={source.name} />}
            </div>
          )}

          {/* History chart */}
          <HistoryChart history={history} marker={marker} />

          {/* All readings */}
          {history && history.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">All readings</p>
              <div className="space-y-1">
                {history.map((r, i) => (
                  <div key={r.id} className="flex items-center justify-between text-sm bg-slate-50 rounded-lg px-3 py-2">
                    <span className="text-slate-500 text-xs">{r.date}</span>
                    <span className="font-semibold text-slate-800 tabular-nums">
                      {r.value} {r.unit || marker.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Raw source */}
          {source && (
            <div>
              <button
                onClick={() => setShowSource(!showSource)}
                className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
              >
                <Database className="w-4 h-4" />
                {showSource ? 'Hide' : 'View'} raw source
                <ChevronRight className={`w-4 h-4 transition-transform ${showSource ? 'rotate-90' : ''}`} />
              </button>
              {showSource && <SourceEmbed source={source} />}
            </div>
          )}

          {/* Delete source */}
          {source && (
            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  if (confirm(`Delete source "${source.name}" and all its results?`)) {
                    deleteSource(source.id)
                    onClose()
                  }
                }}
                className="flex items-center gap-2 text-xs text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove this source
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between items-start gap-4">
      <span className="text-xs text-slate-500 flex-shrink-0">{label}</span>
      <span className="text-xs font-medium text-slate-800 text-right">{value}</span>
    </div>
  )
}
