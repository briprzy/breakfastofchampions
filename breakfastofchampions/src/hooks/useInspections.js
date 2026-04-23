import { useState, useCallback } from 'react'
import { buildBlankChecklist } from '../data/checklist'

const STORAGE_KEY = 'site-inspections'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function save(inspections) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(inspections))
}

function newInspection() {
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: 'draft',
    siteDetails: {
      siteName: '',
      address: '',
      inspectorName: '',
      date: new Date().toISOString().slice(0, 10),
      weather: '',
    },
    checklist: buildBlankChecklist(),
    overallNotes: '',
  }
}

export function useInspections() {
  const [inspections, setInspections] = useState(load)

  const persist = useCallback((updated) => {
    setInspections(updated)
    save(updated)
  }, [])

  const createInspection = useCallback(() => {
    const insp = newInspection()
    persist([insp, ...inspections])
    return insp.id
  }, [inspections, persist])

  const updateInspection = useCallback((id, patch) => {
    const updated = inspections.map(i => i.id === id ? { ...i, ...patch } : i)
    persist(updated)
  }, [inspections, persist])

  const deleteInspection = useCallback((id) => {
    persist(inspections.filter(i => i.id !== id))
  }, [inspections, persist])

  const getInspection = useCallback((id) => {
    return inspections.find(i => i.id === id) ?? null
  }, [inspections])

  return { inspections, createInspection, updateInspection, deleteInspection, getInspection }
}
