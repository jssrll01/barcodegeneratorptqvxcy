import { readItem, writeItem, STORAGE_KEYS } from './storage'

export const EMPTY_LIST = []

export const makeId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`

export function appendHistory(entry, limit) {
  const stored = readItem(STORAGE_KEYS.history, EMPTY_LIST)
  const list = Array.isArray(stored) ? stored : []
  const next = [{ id: makeId(), createdAt: new Date().toISOString(), ...entry }, ...list].slice(0, limit)
  return writeItem(STORAGE_KEYS.history, next)
}

export function makeLibraryItem({ format, value, label = '', source = 'generate', options = null }) {
  const now = new Date().toISOString()
  return { id: makeId(), format, value, label, note: '', tags: [], collectionId: '', favorite: false, source, options, createdAt: now, updatedAt: now }
}

export const newestFirst = (a, b) => String(b.createdAt).localeCompare(String(a.createdAt))
