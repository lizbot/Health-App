import Papa from 'papaparse'
import { normalizeTestName } from '../data/testAliases'

/**
 * Parse raw lab data from various formats into a canonical result array.
 * Returns: Array<{ name, normalizedId, value, unit, referenceRange, date, rawLine }>
 */

// ── Text / paste parser ─────────────────────────────────────────────────────
// Handles common lab report text patterns:
//   "Glucose         95        mg/dL    [70-100]   Normal"
//   "Hemoglobin: 14.2 g/dL (13.5-17.5)"
//   "HbA1c                 5.4 %"

const VALUE_UNIT_RE = /([+-]?\d+(?:\.\d+)?)\s*([a-zµ%/°\w²³]*)/i
const RANGE_RE = /[\[(]([0-9.<>= \-–]+)[)\]]/
const DATE_RE = /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}[\/\-]\d{2}[\/\-]\d{2})\b/

function extractDate(text) {
  const m = text.match(DATE_RE)
  if (!m) return null
  const d = new Date(m[1])
  return isNaN(d) ? null : d.toISOString().slice(0, 10)
}

function parseLine(line) {
  // Skip blank, header-ish, or pure-label lines
  if (!line.trim() || !/\d/.test(line)) return null

  // Detect colon-separated format: "Test Name: value unit"
  const colonIdx = line.indexOf(':')
  let name, rest
  if (colonIdx > 0 && colonIdx < 40) {
    name = line.slice(0, colonIdx).trim()
    rest = line.slice(colonIdx + 1).trim()
  } else {
    // Tab or multi-space separated
    const parts = line.split(/\t|  +/)
    if (parts.length < 2) return null
    name = parts[0].trim()
    rest = parts.slice(1).join(' ')
  }

  if (!name || name.length > 60) return null

  const valueMatch = rest.match(VALUE_UNIT_RE)
  if (!valueMatch) return null
  const value = parseFloat(valueMatch[1])
  const unit = valueMatch[2] || ''

  const rangeMatch = rest.match(RANGE_RE)
  const referenceRange = rangeMatch ? rangeMatch[1].trim() : ''

  return { name, value, unit, referenceRange, rawLine: line.trim() }
}

export function parseText(text, sourceDate) {
  const results = []
  const lines = text.split('\n')
  let headerDate = null

  for (const line of lines) {
    const d = extractDate(line)
    if (d && !headerDate) headerDate = d

    const parsed = parseLine(line)
    if (!parsed) continue

    const normalizedId = normalizeTestName(parsed.name)
    results.push({
      ...parsed,
      normalizedId,
      date: sourceDate || headerDate || new Date().toISOString().slice(0, 10),
    })
  }
  return results
}

// ── CSV parser ───────────────────────────────────────────────────────────────
// Flexible: auto-detects column mapping
const COLUMN_ALIASES = {
  name:   ['test', 'test name', 'name', 'analyte', 'description', 'marker'],
  value:  ['value', 'result', 'result value', 'your result', 'measured'],
  unit:   ['unit', 'units', 'uom'],
  range:  ['reference range', 'ref range', 'normal range', 'range', 'reference', 'normal'],
  date:   ['date', 'collection date', 'report date', 'test date', 'specimen date'],
}

function findColumn(headers, aliases) {
  for (const alias of aliases) {
    const idx = headers.findIndex(h => h.toLowerCase().includes(alias))
    if (idx >= 0) return idx
  }
  return -1
}

export function parseCsv(csvText, sourceDate) {
  const { data, meta } = Papa.parse(csvText, { header: false, skipEmptyLines: true })
  if (!data.length) return []

  // Find header row (first row with mostly string content)
  let headerRow = 0
  const headers = data[headerRow].map(String)

  const nameCol  = findColumn(headers, COLUMN_ALIASES.name)
  const valueCol = findColumn(headers, COLUMN_ALIASES.value)
  const unitCol  = findColumn(headers, COLUMN_ALIASES.unit)
  const rangeCol = findColumn(headers, COLUMN_ALIASES.range)
  const dateCol  = findColumn(headers, COLUMN_ALIASES.date)

  if (nameCol < 0 || valueCol < 0) return []

  const results = []
  for (let i = headerRow + 1; i < data.length; i++) {
    const row = data[i]
    const rawName = row[nameCol]?.trim()
    if (!rawName) continue
    const rawValue = row[valueCol]?.trim()
    if (!rawValue) continue
    const value = parseFloat(rawValue)
    if (isNaN(value)) continue

    const unit = unitCol >= 0 ? (row[unitCol]?.trim() || '') : ''
    const referenceRange = rangeCol >= 0 ? (row[rangeCol]?.trim() || '') : ''
    const date = dateCol >= 0
      ? (row[dateCol]?.trim() || sourceDate || new Date().toISOString().slice(0, 10))
      : (sourceDate || new Date().toISOString().slice(0, 10))

    results.push({
      name: rawName,
      normalizedId: normalizeTestName(rawName),
      value,
      unit,
      referenceRange,
      date,
      rawLine: row.join(','),
    })
  }
  return results
}

// ── JSON parser ───────────────────────────────────────────────────────────────
// Schema:
// { source, date, results: [{ name, value, unit, referenceRange, status }] }
// Also handles LabCorp/Quest-style nested JSON if encountered.

export function parseJson(jsonText, sourceDate) {
  let data
  try {
    data = JSON.parse(jsonText)
  } catch {
    return []
  }

  // Normalize various JSON shapes
  let items = []
  if (Array.isArray(data)) {
    items = data
  } else if (Array.isArray(data.results)) {
    items = data.results
  } else if (Array.isArray(data.data)) {
    items = data.data
  } else if (Array.isArray(data.labs)) {
    items = data.labs
  } else {
    // Try flat key-value: { "Glucose": 95, ... }
    items = Object.entries(data).map(([k, v]) => ({
      name: k,
      value: typeof v === 'object' ? v.value : v,
      unit: typeof v === 'object' ? v.unit : '',
      referenceRange: typeof v === 'object' ? v.referenceRange : '',
      date: typeof v === 'object' ? v.date : '',
    }))
  }

  const defaultDate = (Array.isArray(data) ? null : data.date) || sourceDate || new Date().toISOString().slice(0, 10)

  return items
    .filter(item => item.name != null && item.value != null)
    .map(item => ({
      name: String(item.name),
      normalizedId: normalizeTestName(String(item.name)),
      value: parseFloat(item.value),
      unit: item.unit || item.units || '',
      referenceRange: item.referenceRange || item.reference_range || item.range || '',
      date: item.date || defaultDate,
      rawLine: JSON.stringify(item),
    }))
    .filter(r => !isNaN(r.value))
}

// ── Main dispatcher ───────────────────────────────────────────────────────────

export function parseLabData(content, format, sourceDate) {
  switch (format) {
    case 'json': return parseJson(content, sourceDate)
    case 'csv':  return parseCsv(content, sourceDate)
    default:     return parseText(content, sourceDate)
  }
}
