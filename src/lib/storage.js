const PREFIX = 'xo:'

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    const value = JSON.parse(raw)
    if (fallback === null) return value
    if (Array.isArray(fallback)) return Array.isArray(value) ? value : fallback
    if (typeof fallback === 'object') {
      return value && typeof value === 'object' && !Array.isArray(value) ? { ...fallback, ...value } : fallback
    }
    return typeof value === typeof fallback ? value : fallback
  } catch {
    return fallback
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
