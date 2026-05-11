import { useState, useRef } from 'react'
import { X, Upload, Link, FileText, ClipboardPaste, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react'

const TABS = [
  { id: 'paste', label: 'Paste text', icon: ClipboardPaste },
  { id: 'file',  label: 'Upload file', icon: Upload },
  { id: 'url',   label: 'URL / link', icon: Link },
  { id: 'json',  label: 'JSON',       icon: FileText },
]

const EXAMPLE_CSV = `Test Name,Value,Unit,Reference Range,Date
Glucose,92,mg/dL,70-99,2024-11-15
HbA1c,5.3,%,<5.7%,2024-11-15
Total Cholesterol,185,mg/dL,<200,2024-11-15
LDL Cholesterol,105,mg/dL,<130,2024-11-15
HDL Cholesterol,58,mg/dL,>40,2024-11-15
Triglycerides,88,mg/dL,<150,2024-11-15
TSH,1.8,mIU/L,0.4-4.0,2024-11-15
Vitamin D (25-OH),42,ng/mL,30-80,2024-11-15
hsCRP,0.6,mg/L,<3.0,2024-11-15
Ferritin,65,ng/mL,12-300,2024-11-15`

const EXAMPLE_TEXT = `LabCorp Patient Report  Date: 2024-11-15

Hemoglobin      14.2    g/dL    [13.5-17.5]   Normal
Hematocrit      43.1    %       [41.0-53.0]   Normal
WBC             6.2     x10E3/uL [4.5-11.0]  Normal
Platelets       245     x10E3/uL [150-400]   Normal
Creatinine      0.92    mg/dL   [0.70-1.30]   Normal
eGFR            >60     mL/min  [>=60]        Normal
ALT             22      U/L     [0-40]        Normal
AST             24      U/L     [0-40]        Normal
Albumin         4.4     g/dL    [3.5-5.5]     Normal`

const EXAMPLE_JSON = `{
  "source": "Quest Diagnostics",
  "date": "2024-11-15",
  "results": [
    { "name": "Testosterone Total", "value": 620, "unit": "ng/dL", "referenceRange": "300-1000" },
    { "name": "Free Testosterone",  "value": 115, "unit": "pg/mL",  "referenceRange": "50-210" },
    { "name": "DHEA-S",             "value": 285, "unit": "ug/dL",  "referenceRange": "100-500" },
    { "name": "Estradiol",          "value": 28,  "unit": "pg/mL",  "referenceRange": "10-40" },
    { "name": "Cortisol AM",        "value": 14,  "unit": "ug/dL",  "referenceRange": "6-23" },
    { "name": "SHBG",               "value": 32,  "unit": "nmol/L", "referenceRange": "10-57" },
    { "name": "IGF-1",              "value": 180, "unit": "ng/mL",  "referenceRange": "75-250" }
  ]
}`

export function DataImport({ onImport, onClose }) {
  const [tab, setTab] = useState('paste')
  const [content, setContent] = useState('')
  const [url, setUrl] = useState('')
  const [sourceName, setSourceName] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const fileRef = useRef()

  function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return

    // Size limits — files are stored in localStorage; oversized files will
    // exceed the ~5 MB storage quota and degrade browser performance.
    const MB = 1024 * 1024
    const isPdf = file.type === 'application/pdf'
    const limit = isPdf ? 20 * MB : 5 * MB
    if (file.size > limit) {
      setResult({ success: false, error: `File too large (${(file.size / MB).toFixed(1)} MB). Limit is ${isPdf ? 20 : 5} MB.` })
      e.target.value = ''
      return
    }

    if (!sourceName) setSourceName(file.name)

    const reader = new FileReader()
    if (isPdf) {
      reader.onload = ev => {
        setContent('__PDF__')
        importData({
          name: sourceName || file.name,
          type: 'pdf',
          content: file.name,
          fileDataUrl: ev.target.result,
          date,
        })
      }
      reader.readAsDataURL(file)
    } else {
      reader.onload = ev => setContent(ev.target.result)
      reader.readAsText(file)
    }
  }

  function guessFormat() {
    if (tab === 'json') return 'json'
    const trimmed = content.trim()
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) return 'json'
    if (trimmed.includes(',') && trimmed.split('\n').length > 1) return 'csv'
    return 'text'
  }

  function importData(override) {
    setLoading(true)
    try {
      const payload = override ?? {
        name: sourceName || `Import ${date}`,
        type: guessFormat(),
        content,
        fileDataUrl: null,
        url: tab === 'url' ? url : null,
        date,
      }
      if (tab === 'url') {
        payload.content = `URL: ${url}`
        payload.type = 'url'
      }
      const { count } = onImport(payload)
      setResult({ success: true, count })
    } catch (err) {
      setResult({ success: false, error: err.message })
    } finally {
      setLoading(false)
    }
  }

  const canImport = tab === 'url' ? url : content

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Import lab results</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {result ? (
          <div className="p-8 text-center flex-1">
            {result.success ? (
              <>
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <p className="text-lg font-semibold text-slate-800">Import complete</p>
                <p className="text-slate-500 mt-1">
                  {result.count} result{result.count !== 1 ? 's' : ''} imported.
                  {result.count === 0 && ' No recognisable test values were found — try a different format.'}
                </p>
                <button
                  onClick={onClose}
                  className="mt-6 px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
                >
                  Done
                </button>
              </>
            ) : (
              <>
                <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
                <p className="text-lg font-semibold text-slate-800">Import failed</p>
                <p className="text-slate-500 mt-1">{result.error}</p>
                <button
                  onClick={() => setResult(null)}
                  className="mt-6 px-6 py-2.5 bg-slate-600 text-white rounded-lg hover:bg-slate-700 font-medium"
                >
                  Try again
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex border-b border-slate-100 px-6">
              {TABS.map(t => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 transition-colors ${
                    tab === t.id
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <t.icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Metadata */}
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Source name</label>
                  <input
                    value={sourceName}
                    onChange={e => setSourceName(e.target.value)}
                    placeholder="e.g. LabCorp — November 2024"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>
              </div>

              {/* Tab content */}
              {tab === 'paste' && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Paste lab report text (any format)
                  </label>
                  <textarea
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    rows={10}
                    placeholder={EXAMPLE_TEXT}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                  />
                </div>
              )}

              {tab === 'file' && (
                <div>
                  <input ref={fileRef} type="file" accept=".pdf,.csv,.txt,.json" className="hidden" onChange={handleFile} />
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="w-full border-2 border-dashed border-slate-300 rounded-xl py-10 flex flex-col items-center gap-2 hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
                  >
                    <Upload className="w-8 h-8 text-slate-400" />
                    <span className="text-sm font-medium text-slate-600">Click to choose file</span>
                    <span className="text-xs text-slate-400">PDF, CSV, TXT, JSON</span>
                  </button>
                  {content && (
                    <p className="mt-2 text-xs text-slate-500">
                      Preview: {content.slice(0, 120)}…
                    </p>
                  )}
                </div>
              )}

              {tab === 'url' && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Lab portal URL</label>
                  <input
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                    placeholder="https://patient.labcorp.com/results/..."
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                  <p className="mt-2 text-xs text-slate-400">
                    The URL will be saved and opened in an embedded frame when you view results. Lab portals require you to be logged in.
                  </p>
                </div>
              )}

              {tab === 'json' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-slate-600">JSON data</label>
                    <button
                      onClick={() => setContent(EXAMPLE_JSON)}
                      className="text-xs text-indigo-600 hover:text-indigo-800"
                    >
                      Load example
                    </button>
                  </div>
                  <textarea
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    rows={12}
                    placeholder={EXAMPLE_JSON}
                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-300 resize-none"
                  />
                </div>
              )}

              {/* Example loaders */}
              {tab === 'paste' && (
                <div className="flex gap-2">
                  <button onClick={() => setContent(EXAMPLE_TEXT)} className="text-xs text-indigo-600 hover:text-indigo-800">
                    Load text example
                  </button>
                  <span className="text-slate-300">·</span>
                  <button onClick={() => { setTab('paste'); setContent(EXAMPLE_CSV) }} className="text-xs text-indigo-600 hover:text-indigo-800">
                    Load CSV example
                  </button>
                </div>
              )}
            </div>

            {/* Privacy notice */}
            <div className="mx-6 mb-2 flex items-start gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-emerald-800 leading-snug">
                <span className="font-semibold">Your data never leaves this device.</span>{' '}
                Files are read entirely in your browser and stored in localStorage only.
                No file content is uploaded, transmitted, or logged anywhere.
              </p>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
              <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:text-slate-900">
                Cancel
              </button>
              <button
                onClick={() => importData()}
                disabled={!canImport || loading}
                className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Importing…' : 'Import results'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
