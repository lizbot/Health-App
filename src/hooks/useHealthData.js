import { useState, useCallback, useMemo } from 'react'
import { v4 as uuid } from 'uuid'
import {
  migrateV1IfNeeded,
  loadUsers, saveUsers, createUser, updateUser, deleteUser,
  loadActiveUserId, saveActiveUserId,
  loadSources, saveSources,
  loadResults, saveResults,
} from '../utils/storageUtils'
import { parseLabData } from '../utils/parseLabResults'
import { MARKERS, evaluateStatus } from '../data/referenceRanges'
import { calcAge } from '../utils/ageUtils'

// Run v1 → multi-user migration once before any state is initialised
migrateV1IfNeeded()

function initState() {
  const users      = loadUsers()
  const activeId   = loadActiveUserId() ?? users[0]?.id ?? null
  const activeUser = users.find(u => u.id === activeId) ?? null
  const sources    = activeId ? loadSources(activeId) : []
  const results    = activeId ? loadResults(activeId) : []
  return { users, activeId, activeUser, sources, results }
}

export function useHealthData() {
  const [state, setState] = useState(initState)
  const { users, activeId, activeUser, sources, results } = state

  // ── Helpers ─────────────────────────────────────────────────────────────────
  function setUsers(next) {
    saveUsers(next)
    setState(s => ({ ...s, users: next }))
  }

  // Reload data for the given user and make them active
  function activateUser(id) {
    saveActiveUserId(id)
    const allUsers = loadUsers()
    setState({
      users:      allUsers,
      activeId:   id,
      activeUser: allUsers.find(u => u.id === id) ?? null,
      sources:    loadSources(id),
      results:    loadResults(id),
    })
  }

  // ── User management ──────────────────────────────────────────────────────────
  const switchUser = useCallback(id => activateUser(id), [])

  const addUser = useCallback(fields => {
    const user = createUser(fields)
    activateUser(user.id)
    return user
  }, [])

  const updateActiveUser = useCallback(fields => {
    if (!activeId) return
    updateUser(activeId, fields)
    setState(s => ({
      ...s,
      users:      s.users.map(u => u.id === activeId ? { ...u, ...fields } : u),
      activeUser: { ...s.activeUser, ...fields },
    }))
  }, [activeId])

  const removeUser = useCallback(id => {
    deleteUser(id)              // wipes storage for that user
    const remaining = loadUsers()
    const nextId    = remaining[0]?.id ?? null
    if (nextId) {
      activateUser(nextId)
    } else {
      setState({ users: [], activeId: null, activeUser: null, sources: [], results: [] })
    }
  }, [])

  // ── Derived: age from birthday ───────────────────────────────────────────────
  const age = useMemo(() => calcAge(activeUser?.birthday) ?? 35, [activeUser?.birthday])

  // ── Derived: latest result per marker ────────────────────────────────────────
  const latestResults = useMemo(() => {
    const map = {}
    for (const r of results) {
      const id = r.normalizedId
      if (!id) continue
      if (!map[id] || r.date > map[id].date) map[id] = r
    }
    return map
  }, [results])

  const historyFor = useCallback(
    normalizedId =>
      results
        .filter(r => r.normalizedId === normalizedId)
        .sort((a, b) => (b.date > a.date ? 1 : -1)),
    [results]
  )

  const dashboardCards = useMemo(() => {
    const gender = activeUser?.gender ?? 'female'
    return MARKERS.map(marker => {
      const latest = latestResults[marker.id]
      const status = latest
        ? evaluateStatus(marker, latest.value, gender, age)
        : 'missing'
      return { marker, latest, status }
    })
  }, [latestResults, activeUser?.gender, age])

  // ── Import / delete sources ──────────────────────────────────────────────────
  const importSource = useCallback(({ name, type, content, fileDataUrl, url, date }) => {
    if (!activeId) return { count: 0 }
    const sourceId  = uuid()
    const newSource = { id: sourceId, name, type, content, fileDataUrl, url, date }
    const parsed    = parseLabData(content, type, date)
    const newResults = parsed.map(r => ({ ...r, id: uuid(), sourceId }))

    setState(s => {
      const updatedSources = [...s.sources, newSource]
      const updatedResults = [...s.results, ...newResults]
      saveSources(activeId, updatedSources)
      saveResults(activeId, updatedResults)
      return { ...s, sources: updatedSources, results: updatedResults }
    })
    return { sourceId, count: newResults.length }
  }, [activeId])

  const deleteSource = useCallback(sourceId => {
    if (!activeId) return
    setState(s => {
      const updatedSources = s.sources.filter(src => src.id !== sourceId)
      const updatedResults = s.results.filter(r   => r.sourceId !== sourceId)
      saveSources(activeId, updatedSources)
      saveResults(activeId, updatedResults)
      return { ...s, sources: updatedSources, results: updatedResults }
    })
  }, [activeId])

  const getSource = useCallback(id => sources.find(s => s.id === id), [sources])

  return {
    // Users
    users, activeUser, activeId,
    switchUser, addUser, updateActiveUser, removeUser,
    // Data
    age, sources, results,
    latestResults, historyFor, dashboardCards,
    importSource, deleteSource, getSource,
  }
}
