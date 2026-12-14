export const NEED = { 3: 3, 4: 4, 5: 4 }
export const other = (mark) => (mark === 'X' ? 'O' : 'X')
export const turnOf = (game) => (game.moves.length % 2 === 0 ? game.first : other(game.first))

export function buildBoard(moves, first, size) {
  const board = Array(size * size).fill(null)
  moves.forEach((cell, n) => {
    if (cell !== null) board[cell] = n % 2 === 0 ? first : other(first)
  })
  return board
}

export function evaluate(board, size) {
  const need = NEED[size]
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]]
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const mark = board[r * size + c]
      if (!mark) continue
      for (const [dr, dc] of dirs) {
        const line = []
        for (let k = 0; k < need; k++) {
          const y = r + dr * k
          const x = c + dc * k
          if (y < 0 || y >= size || x < 0 || x >= size || board[y * size + x] !== mark) break
          line.push(y * size + x)
        }
        if (line.length === need) return { winner: mark, line }
      }
    }
  }
  return board.every(Boolean) ? { winner: 'draw', line: [] } : null
}

export function newGame(setup) {
  const first = setup.first === 'random' ? (Math.random() < 0.5 ? 'X' : 'O') : setup.first
  return { setup, first, moves: [], over: null, results: [], round: 1 }
}

export const isValidGame = (g) =>
  Boolean(g && g.setup && NEED[g.setup.size] && Array.isArray(g.moves) && Array.isArray(g.results))
