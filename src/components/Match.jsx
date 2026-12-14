import { useEffect, useState } from 'react'
import Board from './Board.jsx'
import Dialog from './Dialog.jsx'
import CountUp from './CountUp.jsx'
import Avatar from './Avatar.jsx'
import Celebration from './Celebration.jsx'
import { feedback } from '../lib/feedback.js'
import { DEFAULTS } from '../game/prefs.js'
import { buildBoard, evaluate, newGame, other, turnOf } from '../game/engine.js'
import { chooseMove } from '../game/ai.js'
import { load, save } from '../lib/storage.js'

export default function Match({ game, setGame, quit, startPaused }) {
  const { setup, first, moves, over, results, round } = game
  const [paused, setPaused] = useState(startPaused)
  const [left, setLeft] = useState(setup.timer)
  const [leaving, setLeaving] = useState(false)
  const [wipe, setWipe] = useState(false)
  const prefs = load('settings', DEFAULTS)
  const [hint, setHint] = useState(null)

  const board = buildBoard(moves, first, setup.size)
  const turn = turnOf(game)
  const name = (m) => (m === 'X' ? setup.nameX : setup.nameO)
  const wins = (m) => results.filter((r) => r === m).length
  const target = Math.floor(setup.bestOf / 2) + 1
  const champion = ['X', 'O'].find((m) => wins(m) >= target)
  const done = Boolean(champion) || (setup.bestOf === 1 && Boolean(over))
  const ai = setup.mode === 'ai'
  const thinking = ai && turn === 'O' && !over
  let undoTo = moves.length - 1
  if (ai) while (undoTo >= 0 && (undoTo % 2 === 0 ? first : other(first)) !== 'X') undoTo--

  useEffect(() => {
    const hide = () => { if (document.hidden) setPaused(true) }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [])

  useEffect(() => {
    if (!setup.timer || paused || over || leaving || thinking) return undefined
    const id = setTimeout(() => {
      if (left > 1) {
        setLeft(left - 1)
      } else {
        setGame((g) => ({ ...g, moves: [...g.moves, null] }))
        setLeft(setup.timer)
      }
    }, 1000)
    return () => clearTimeout(id)
  }, [left, paused, over, leaving, setup.timer, setGame, thinking])

  const update = (patch) => {
    setGame({ ...game, ...patch })
    setLeft(setup.timer)
  }

  const play = (cell) => {
    if (over || paused || board[cell]) return
    const next = [...moves, cell]
    const result = evaluate(buildBoard(next, first, setup.size), setup.size)
    if (result) {
      const record = { id: Date.now(), mode: setup.mode || 'pvp', setup, first, moves: next, winner: result.winner }
      save('history', [record, ...load('history', [])].slice(0, 200))
    }
    feedback(result ? (result.winner === 'draw' ? 'draw' : 'win') : 'move')
    update({ moves: next, over: result, results: result ? [...results, result.winner] : results })
  }

  useEffect(() => {
    if (!thinking || paused || leaving) return undefined
    const id = setTimeout(() => play(chooseMove(board, setup.size, 'O', setup.level, setup.persona)), setup.delay)
    return () => clearTimeout(id)
  })

  useEffect(() => {
    if (!prefs.auto || !over || done || leaving) return undefined
    const id = setTimeout(() => update({ moves: [], over: null, first: other(first), round: round + 1 }), 1800)
    return () => clearTimeout(id)
  })

  let status = `${name(turn)} to move (${turn})`
  if (thinking) status = `${setup.nameO} is thinking`
  if (over) status = over.winner === 'draw' ? 'Draw' : `${name(over.winner)} wins the round`
  if (champion && setup.bestOf > 1) status = `${name(champion)} wins the match`

  return (
    <>
      <div className="card scores">
        <div className={turn === 'X' && !over ? 'active' : ''}><Avatar id={prefs.avatarX} />{setup.nameX} (X)<strong><CountUp value={wins('X')} /></strong></div>
        <div className="muted">Round {round}<strong><CountUp value={wins('draw')} /></strong>draws</div>
        <div className={turn === 'O' && !over ? 'active' : ''}><Avatar id={setup.mode === 'ai' ? 'bot' : prefs.avatarO} />{setup.nameO} (O)<strong><CountUp value={wins('O')} /></strong></div>
      </div>
      <p className="between" role="status">
        <span>{status}</span>
        {setup.timer > 0 && !over && !thinking && <span className="muted">{left}s</span>}
      </p>
      {paused && !over ? (
        <div className="card paused">
          <h2>Paused</h2>
          <button className="btn" onClick={() => setPaused(false)}>Resume</button>
        </div>
      ) : (
        <Board board={board} size={setup.size} line={over ? over.line : []} locked={Boolean(over) || thinking} hint={hint && hint.moves === moves ? hint.cell : -1} onPlay={play} />
      )}
      {!over && (
        <div className="between">
          <button className="btn ghost" disabled={undoTo < 0 || paused} onClick={() => update({ moves: moves.slice(0, undoTo) })}>Undo</button>
          <button className="btn ghost" disabled={!moves.length || paused} onClick={() => (prefs.confirmRestart ? setWipe(true) : update({ moves: [] }))}>Restart</button>
          <button className="btn ghost" onClick={() => setPaused(!paused)}>{paused ? 'Resume' : 'Pause'}</button>
          {prefs.hints && <button className="btn ghost" disabled={paused || thinking} onClick={() => setHint({ moves, cell: chooseMove(board, setup.size, turn, 'unbeatable', 'balanced') })}>Hint</button>}
        </div>
      )}
      {over && !done && (
        <button className="btn" onClick={() => update({ moves: [], over: null, first: other(first), round: round + 1 })}>Next round</button>
      )}
      {done && <button className="btn" onClick={() => update(newGame(setup))}>Rematch</button>}
      <button className="btn ghost" onClick={() => setLeaving(true)}>End match</button>
      {over && over.winner !== 'draw' && prefs.confetti && <Celebration key={round} />}
      {wipe && (
        <Dialog title="Restart this round?" text="The current marks will be cleared." confirmLabel="Restart"
          onCancel={() => setWipe(false)} onConfirm={() => { setWipe(false); update({ moves: [] }) }} />
      )}
      {leaving && (
        <Dialog title="End this match?" text="Finished rounds stay in your history." confirmLabel="End"
          onCancel={() => setLeaving(false)} onConfirm={quit} />
      )}
    </>
  )
}
