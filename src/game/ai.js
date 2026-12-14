import { NEED, evaluate, other } from './engine.js'

const PERSONAS = { balanced: [1.1, 1, 1], aggressive: [2, 0.8, 1], defensive: [0.9, 2, 1], trickster: [1.2, 1, 3] }
const open = (board) => board.flatMap((v, i) => (v ? [] : [i]))
const pick = (list) => list[Math.floor(Math.random() * list.length)]

function windows(size) {
  const need = NEED[size]
  const all = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        const y = r + dr * (need - 1)
        const x = c + dc * (need - 1)
        if (y < size && x >= 0 && x < size) all.push(Array.from({ length: need }, (_, k) => (r + dr * k) * size + c + dc * k))
      }
    }
  }
  return all
}

const wins = (board, size, mark) => open(board).filter((cell) => {
  board[cell] = mark
  const result = evaluate(board, size)
  board[cell] = null
  return result?.winner === mark
})

const forks = (board, size, mark) => open(board).filter((cell) => {
  board[cell] = mark
  const count = wins(board, size, mark).length
  board[cell] = null
  return count > 1
})

function best(cells, board, size, mark, persona) {
  const [attack, defend, spread] = PERSONAS[persona] || PERSONAS.balanced
  const all = windows(size)
  const scored = cells.map((cell) => {
    let score = 0
    for (const line of all) {
      if (!line.includes(cell)) continue
      const mine = line.filter((i) => board[i] === mark).length
      const theirs = line.filter((i) => board[i] === other(mark)).length
      if (!theirs) score += attack * 10 ** mine
      if (!mine) score += defend * 10 ** theirs
    }
    return { cell, score }
  }).sort((a, b) => b.score - a.score)
  const top = spread > 1 ? scored.slice(0, spread) : scored.filter((s) => s.score >= scored[0].score - 0.001)
  return pick(top).cell
}

const memo = new Map()

function value(board, cell, mark) {
  board[cell] = mark
  const result = evaluate(board, 3)
  let score
  if (result) score = result.winner === 'draw' ? 0 : open(board).length + 1
  else score = -solve(board, other(mark))
  board[cell] = null
  return score
}

function solve(board, mark) {
  const key = board.map((v) => v || '-').join('') + mark
  if (!memo.has(key)) memo.set(key, Math.max(...open(board).map((cell) => value(board, cell, mark))))
  return memo.get(key)
}

export function chooseMove(source, size, mark, level, persona) {
  const board = source.slice()
  const cells = open(board)
  if (!cells.length) return -1
  if (level === 'unbeatable' && size === 3) {
    const values = cells.map((cell) => value(board, cell, mark))
    const top = Math.max(...values)
    return best(cells.filter((_, i) => values[i] === top), board, size, mark, persona)
  }
  const win = wins(board, size, mark)
  if (win.length && (level !== 'easy' || Math.random() < 0.5)) return win[0]
  if (level === 'easy') return pick(cells)
  const block = wins(board, size, other(mark))
  if (block.length && (level !== 'medium' || Math.random() < 0.6)) return block[0]
  if (level === 'medium' && Math.random() < 0.5) return pick(cells)
  if (level === 'unbeatable') {
    const mine = forks(board, size, mark)
    if (mine.length) return best(mine, board, size, mark, persona)
    const theirs = forks(board, size, other(mark))
    if (theirs.length) return best(theirs, board, size, mark, persona)
  }
  return best(cells, board, size, mark, persona)
}
