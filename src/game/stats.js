import { NEED } from './engine.js'

const nameOf = (r, mark) => (mark === 'X' ? r.setup.nameX : r.setup.nameO)
const oldest = (list) => [...list].sort((a, b) => a.id - b.id)

export function streaks(results) {
  let run = 0
  let best = 0
  for (const won of results) {
    run = won ? run + 1 : 0
    best = Math.max(best, run)
  }
  return { current: run, best }
}

export const playerNames = (list) => [...new Set(list.flatMap((r) => [r.setup.nameX, r.setup.nameO]))]

export function playerStats(list, name) {
  const mine = oldest(list).filter((r) => r.setup.nameX === name || r.setup.nameO === name)
  const won = mine.map((r) => r.winner !== 'draw' && nameOf(r, r.winner) === name)
  const wins = won.filter(Boolean).length
  const draws = mine.filter((r) => r.winner === 'draw').length
  const rate = mine.length ? Math.round((wins / mine.length) * 100) : 0
  return { played: mine.length, wins, draws, losses: mine.length - wins - draws, rate, ...streaks(won) }
}

export function summary(list) {
  const count = (test) => list.filter(test).length
  const moves = list.reduce((sum, r) => sum + r.moves.filter((m) => m !== null).length, 0)
  return {
    total: list.length,
    x: count((r) => r.winner === 'X'),
    o: count((r) => r.winner === 'O'),
    draws: count((r) => r.winner === 'draw'),
    ai: count((r) => r.mode === 'ai'),
    average: list.length ? Math.round(moves / list.length) : 0,
    sizes: [3, 4, 5].map((size) => ({ label: `${size}x${size}`, value: count((r) => r.setup.size === size) })),
  }
}

export function activity(list, now = Date.now()) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now)
    day.setDate(day.getDate() - (6 - i))
    const key = day.toDateString()
    return { label: day.toLocaleDateString(undefined, { weekday: 'narrow' }), value: list.filter((r) => new Date(r.id).toDateString() === key).length }
  })
}

const quick = (r) => r.winner !== 'draw' &&
  r.moves.filter((m, i) => m !== null && (i % 2 === 0) === (r.winner === r.first)).length === NEED[r.setup.size]

export function achievements(list) {
  const ai = oldest(list).filter((r) => r.mode === 'ai')
  const beat = ai.filter((r) => r.winner === 'X')
  const level = (name) => beat.some((r) => r.setup.level === name)
  const best = streaks(ai.map((r) => r.winner === 'X')).best
  const decided = list.filter((r) => r.winner !== 'draw')
  return [
    ['First win', 'Win a round', decided.length > 0],
    ['Warming up', 'Play 10 rounds', list.length >= 10],
    ['Regular', 'Play 50 rounds', list.length >= 50],
    ['Veteran', 'Play 100 rounds', list.length >= 100],
    ['Rookie slayer', 'Beat the Easy AI', level('easy')],
    ['Contender', 'Beat the Medium AI', level('medium')],
    ['Giant killer', 'Beat the Hard AI', level('hard')],
    ['Immovable', 'Draw the Unbeatable AI', ai.some((r) => r.setup.level === 'unbeatable' && r.winner === 'draw')],
    ['On a roll', 'Beat the AI 3 times in a row', best >= 3],
    ['Unstoppable', 'Beat the AI 5 times in a row', best >= 5],
    ['Wider view', 'Win on a 4x4 board', decided.some((r) => r.setup.size === 4)],
    ['Grand master', 'Win on a 5x5 board', decided.some((r) => r.setup.size === 5)],
    ['Lightning', 'Win with the fewest marks', list.some(quick)],
    ['Peacemaker', 'Draw 5 rounds', list.length - decided.length >= 5],
    ['Counterpunch', 'Win while moving second', decided.some((r) => r.winner !== r.first)],
    ['Collector', 'Beat all 4 AI personalities', new Set(beat.map((r) => r.setup.persona)).size >= 4],
  ].map(([title, text, done]) => ({ title, text, done }))
}
