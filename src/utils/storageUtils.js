import { v4 as uuid } from 'uuid'

// ── Key scheme ────────────────────────────────────────────────────────────────
// hd_users            → JSON array of all user profile objects
// hd_active_user      → string user ID of the currently active user
// hd_sources_{userId} → JSON array of sources for that user
// hd_results_{userId} → JSON array of results for that user
//
// Legacy keys (v1, single-user) are migrated automatically on first load.

const KEYS = {
  USERS:       'hd_users',
  ACTIVE_USER: 'hd_active_user',
  sources: id => `hd_sources_${id}`,
  results: id => `hd_results_${id}`,
  // v1 legacy
  V1_PROFILE: 'hd_profile',
  V1_SOURCES: 'hd_sources',
  V1_RESULTS: 'hd_results',
}

function parse(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback }
  catch { return fallback }
}

// ── Migration from v1 (single-user) ──────────────────────────────────────────
export function migrateV1IfNeeded() {
  // Already migrated if hd_users exists
  if (localStorage.getItem(KEYS.USERS)) return

  const oldProfile = parse(KEYS.V1_PROFILE, null)
  const oldSources = localStorage.getItem(KEYS.V1_SOURCES)
  const oldResults = localStorage.getItem(KEYS.V1_RESULTS)

  // Nothing to migrate — fresh install
  if (!oldProfile && !oldSources) return

  const userId = uuid()
  const user = {
    id:        userId,
    firstName: oldProfile?.firstName ?? '',
    lastName:  oldProfile?.lastName  ?? '',
    birthday:  oldProfile?.birthday  ?? '',
    gender:    oldProfile?.gender    ?? 'female',
    goal:      oldProfile?.goal      ?? 'general',
    createdAt: new Date().toISOString(),
  }

  localStorage.setItem(KEYS.USERS,       JSON.stringify([user]))
  localStorage.setItem(KEYS.ACTIVE_USER, userId)
  if (oldSources) localStorage.setItem(KEYS.sources(userId), oldSources)
  if (oldResults) localStorage.setItem(KEYS.results(userId), oldResults)

  // Remove legacy keys
  localStorage.removeItem(KEYS.V1_PROFILE)
  localStorage.removeItem(KEYS.V1_SOURCES)
  localStorage.removeItem(KEYS.V1_RESULTS)
}

// ── Users ─────────────────────────────────────────────────────────────────────
export function loadUsers() {
  return parse(KEYS.USERS, [])
}

export function saveUsers(users) {
  localStorage.setItem(KEYS.USERS, JSON.stringify(users))
}

export function loadActiveUserId() {
  return localStorage.getItem(KEYS.ACTIVE_USER) ?? null
}

export function saveActiveUserId(id) {
  localStorage.setItem(KEYS.ACTIVE_USER, id)
}

export function createUser(fields = {}) {
  const id = uuid()
  const user = {
    id,
    firstName: fields.firstName ?? '',
    lastName:  fields.lastName  ?? '',
    birthday:  fields.birthday  ?? '',
    gender:    fields.gender    ?? 'female',
    goal:      fields.goal      ?? 'general',
    createdAt: new Date().toISOString(),
  }
  const users = [...loadUsers(), user]
  saveUsers(users)
  return user
}

export function updateUser(id, fields) {
  const users = loadUsers().map(u => u.id === id ? { ...u, ...fields } : u)
  saveUsers(users)
}

export function deleteUser(id) {
  const users = loadUsers().filter(u => u.id !== id)
  saveUsers(users)
  // Erase all data belonging to this user
  localStorage.removeItem(KEYS.sources(id))
  localStorage.removeItem(KEYS.results(id))
  // If the deleted user was active, switch to the first remaining user
  if (loadActiveUserId() === id) {
    const next = users[0]?.id ?? null
    if (next) saveActiveUserId(next)
    else localStorage.removeItem(KEYS.ACTIVE_USER)
  }
}

// ── Per-user sources & results ────────────────────────────────────────────────
export function loadSources(userId) {
  return parse(KEYS.sources(userId), [])
}

export function saveSources(userId, sources) {
  localStorage.setItem(KEYS.sources(userId), JSON.stringify(sources))
}

export function loadResults(userId) {
  return parse(KEYS.results(userId), [])
}

export function saveResults(userId, results) {
  localStorage.setItem(KEYS.results(userId), JSON.stringify(results))
}

export function clearAll() {
  Object.keys(localStorage)
    .filter(k => k.startsWith('hd_'))
    .forEach(k => localStorage.removeItem(k))
}
