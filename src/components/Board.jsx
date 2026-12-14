import './game.css'

function Mark({ mark }) {
  return (
    <svg className={`mark mark-${mark}`} viewBox="0 0 100 100" aria-hidden="true">
      {mark === 'X'
        ? <path pathLength="1" d="M26 26L74 74M74 26L26 74" />
        : <circle pathLength="1" cx="50" cy="50" r="27" />}
    </svg>
  )
}

function arrows(e) {
  const cells = [...e.currentTarget.querySelectorAll('.cell')]
  const size = Math.sqrt(cells.length)
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -size, ArrowDown: size }[e.key]
  if (!step) return
  e.preventDefault()
  cells[cells.indexOf(document.activeElement) + step]?.focus()
}

export default function Board({ board, size, line, locked, hint, onPlay }) {
  const point = (i) => ({ x: (i % size) + 0.5, y: Math.floor(i / size) + 0.5 })
  const from = line.length ? point(line[0]) : null
  const to = line.length ? point(line[line.length - 1]) : null

  return (
    <div className="board" onKeyDown={arrows} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
      {board.map((mark, i) => (
        <button key={i} className={line.includes(i) ? 'cell win' : i === hint ? 'cell hint' : 'cell'} aria-disabled={locked || Boolean(mark)}
          aria-label={`Row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}, ${mark || 'empty'}`}
          onClick={() => { if (!locked && !mark) onPlay(i) }}>
          {mark && <Mark mark={mark} />}
        </button>
      ))}
      {from && (
        <svg className="winline" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          <line pathLength="1" x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
        </svg>
      )}
    </div>
  )
}
