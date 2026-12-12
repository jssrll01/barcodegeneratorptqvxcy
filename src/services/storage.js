const PREFIX = 'barcoder'
export const SCHEMA_VERSION = 1
const LIMIT_BYTES = 5 * 1024 * 1024

export const STORAGE_KEYS = {
  settings: 'settings',
  history: 'history',
  library: 'library',
  collections: 'collections'
}
const STORAGE_NAMES = Object.values(STORAGE_KEYS)

const valueListeners = new Map()
const errorListeners = new Set()

const keyFor = (name) => `${PREFIX}:v${SCHEMA_VERSION}:${name}`
const backupKeyFor = (name) => `${PREFIX}:backup:${name}`
const schemaKey = `${PREFIX}:schema`

// Each schema bump adds one step: MIGRATIONS[1] upgrades version 1 data to version 2.
const MIGRATIONS = {}

function clone(value) {
  return value === undefined ? value : JSON.parse(JSON.stringify(value))
}

function safeGet(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function isQuotaError(error) {
  return Boolean(error) && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED' || error.code === 22 || error.code === 1014)
}

function emitValue(name, value) {
  const set = valueListeners.get(name)
  if (set) set.forEach((listener) => listener(value))
}

function reportError(error) {
  errorListeners.forEach((listener) => listener(error))
}

function removeBackups() {
  const doomed = []
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index)
    if (key && key.startsWith(`${PREFIX}:backup:`)) doomed.push(key)
  }
  doomed.forEach((key) => localStorage.removeItem(key))
}

export function readItem(name, fallback) {
  const raw = safeGet(keyFor(name))
  if (raw === null) return clone(fallback)
  try {
    return JSON.parse(raw)
  } catch {
    try {
      localStorage.setItem(backupKeyFor(name), raw)
    } catch {
      // The backup is best effort: a full disk must not block recovery.
    }
    reportError({ type: 'corrupted', name })
    return clone(fallback)
  }
}

export function writeItem(name, value) {
  let raw
  try {
    raw = JSON.stringify(value)
  } catch {
    reportError({ type: 'unavailable', name })
    return { ok: false, reason: 'unavailable' }
  }
  try {
    localStorage.setItem(keyFor(name), raw)
  } catch (error) {
    if (!isQuotaError(error)) {
      reportError({ type: 'unavailable', name })
      return { ok: false, reason: 'unavailable' }
    }
    try {
      removeBackups()
      localStorage.setItem(keyFor(name), raw)
    } catch {
      reportError({ type: 'quota', name })
      return { ok: false, reason: 'quota' }
    }
  }
  emitValue(name, value)
  return { ok: true }
}

export function removeItem(name) {
  try {
    localStorage.removeItem(keyFor(name))
  } catch {
    reportError({ type: 'unavailable', name })
  }
  emitValue(name, undefined)
}

export function subscribe(name, listener) {
  if (!valueListeners.has(name)) valueListeners.set(name, new Set())
  valueListeners.get(name).add(listener)
  return () => valueListeners.get(name).delete(listener)
}

export function onStorageError(listener) {
  errorListeners.add(listener)
  return () => errorListeners.delete(listener)
}

export function getUsage() {
  let bytes = 0
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (key && key.startsWith(`${PREFIX}:`)) bytes += (key.length + (localStorage.getItem(key) || '').length) * 2
    }
  } catch {
    bytes = 0
  }
  return { usedBytes: bytes, limitBytes: LIMIT_BYTES, ratio: Math.min(1, bytes / LIMIT_BYTES) }
}

export function clearAllData() {
  const doomed = []
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (key && key.startsWith(`${PREFIX}:`) && key !== schemaKey) doomed.push(key)
    }
    doomed.forEach((key) => localStorage.removeItem(key))
  } catch {
    reportError({ type: 'unavailable', name: 'all' })
  }
  STORAGE_NAMES.forEach((name) => emitValue(name, undefined))
}

export function exportAllData() {
  const data = {}
  STORAGE_NAMES.forEach((name) => {
    const value = readItem(name, undefined)
    if (value !== undefined) data[name] = value
  })
  return { app: 'barcoder', schema: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data }
}

export function migrateData(data, fromVersion) {
  let current = data
  for (let version = fromVersion; version < SCHEMA_VERSION; version += 1) {
    if (MIGRATIONS[version]) current = MIGRATIONS[version](current)
  }
  return current
}

export function importAllData(payload) {
  const valid = payload && payload.app === 'barcoder' && typeof payload.schema === 'number' && payload.data && typeof payload.data === 'object'
  if (!valid) return { ok: false, reason: 'invalid' }
  if (payload.schema > SCHEMA_VERSION) return { ok: false, reason: 'newer' }
  const migrated = migrateData(payload.data, payload.schema)
  const imported = []
  for (const name of STORAGE_NAMES) {
    if (name in migrated) {
      const result = writeItem(name, migrated[name])
      if (!result.ok) return { ok: false, reason: result.reason }
      imported.push(name)
    }
  }
  return { ok: true, imported }
}

export function migrateStorage() {
  const stored = Number(safeGet(schemaKey)) || SCHEMA_VERSION
  if (stored < SCHEMA_VERSION) {
    const previous = {}
    STORAGE_NAMES.forEach((name) => {
      const raw = safeGet(`${PREFIX}:v${stored}:${name}`)
      if (raw === null) return
      try {
        previous[name] = JSON.parse(raw)
      } catch {
        previous[name] = undefined
      }
    })
    const upgraded = migrateData(previous, stored)
    Object.entries(upgraded).forEach(([name, value]) => {
      if (value !== undefined) writeItem(name, value)
    })
  }
  try {
    localStorage.setItem(schemaKey, String(SCHEMA_VERSION))
  } catch {
    reportError({ type: 'unavailable', name: 'schema' })
  }
}
