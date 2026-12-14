import { NEED } from './engine.js'
import { load, save } from '../lib/storage.js'

export function isRecord(r) {
  const setup = r?.setup
  if (!setup || !NEED[setup.size] || !Number.isFinite(r.id)) return false
  if (typeof setup.nameX !== 'string' || typeof setup.nameO !== 'string') return false
  if (!['X', 'O'].includes(r.first) || !['X', 'O', 'draw'].includes(r.winner)) return false
  if (!['pvp', 'ai'].includes(r.mode) || !Array.isArray(r.moves) || r.moves.length > 200) return false
  const cells = r.moves.filter((m) => m !== null)
  return cells.every((m) => Number.isInteger(m) && m >= 0 && m < setup.size ** 2) && new Set(cells).size === cells.length
}

export const readHistory = () => load('history', []).filter(isRecord)
export const writeHistory = (list) => save('history', list.slice(0, 200))

export function parseImport(text) {
  try {
    const data = JSON.parse(text)
    const list = Array.isArray(data) ? data : data?.matches
    return Array.isArray(list) ? list.filter(isRecord) : null
  } catch {
    return null
  }
}

export function merge(current, incoming) {
  const map = new Map([...incoming, ...current].map((r) => [r.id, r]))
  return [...map.values()].sort((a, b) => b.id - a.id).slice(0, 200)
}

export function exportHistory(list) {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'xo', matches: list })], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'xo-history.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
