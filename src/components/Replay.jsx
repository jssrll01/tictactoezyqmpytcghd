import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import Board from './Board.jsx'
import Select from './Select.jsx'
import { buildBoard, evaluate, other } from '../game/engine.js'
import './history.css'

const SPEEDS = [{ value: 1400, label: '0.5x' }, { value: 800, label: '1x' }, { value: 400, label: '2x' }]

export default function Replay({ record, onClose }) {
  const { setup, first, moves } = record
  const end = moves.length
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(800)
  const board = buildBoard(moves.slice(0, step), first, setup.size)
  const result = step === end ? evaluate(board, setup.size) : null

  useEffect(() => {
    if (!playing) return undefined
    const id = setTimeout(() => {
      setStep((s) => Math.min(s + 1, end))
      if (step + 1 >= end) setPlaying(false)
    }, speed)
    return () => clearTimeout(id)
  }, [playing, step, end, speed])

  const jump = (to) => { setPlaying(false); setStep(Math.max(0, Math.min(end, to))) }
  const toggle = () => {
    if (!playing && step >= end) setStep(0)
    setPlaying(!playing)
  }

  let text = 'Start position'
  if (step) {
    const mark = (step - 1) % 2 === 0 ? first : other(first)
    const cell = moves[step - 1]
    const who = mark === 'X' ? setup.nameX : setup.nameO
    text = cell === null ? `${who} ran out of time` : `${who}: row ${Math.floor(cell / setup.size) + 1}, column ${(cell % setup.size) + 1}`
  }

  return (
    <>
      <button className="btn ghost" onClick={onClose}>Back to history</button>
      <p className="between" role="status"><span>{text}</span><span className="muted">{step}/{end}</span></p>
      <Board board={board} size={setup.size} line={result ? result.line : []} locked hint={-1} onPlay={() => {}} />
      <input className="slider" type="range" aria-label="Replay position" min="0" max={end} value={step} onChange={(e) => jump(Number(e.target.value))} />
      <div className="controls">
        <button className="btn ghost" aria-label="First" onClick={() => jump(0)}><SkipBack size={20} /></button>
        <button className="btn ghost" aria-label="Previous" onClick={() => jump(step - 1)}><ChevronLeft size={20} /></button>
        <button className="btn" aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>{playing ? <Pause size={20} /> : <Play size={20} />}</button>
        <button className="btn ghost" aria-label="Next" onClick={() => jump(step + 1)}><ChevronRight size={20} /></button>
        <button className="btn ghost" aria-label="Last" onClick={() => jump(end)}><SkipForward size={20} /></button>
      </div>
      <Select label="Replay speed" value={speed} options={SPEEDS} onChange={setSpeed} />
    </>
  )
}
