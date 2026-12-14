import { useState } from 'react'
import Select from './Select.jsx'
import { load, save } from '../lib/storage.js'
import './game.css'

const list = (pairs) => pairs.map(([value, label]) => ({ value, label }))
const SIZES = list([[3, '3 x 3'], [4, '4 x 4'], [5, '5 x 5']])
const SERIES = list([[1, 'Single round'], [3, 'Best of 3'], [5, 'Best of 5'], [7, 'Best of 7']])
const FIRST = list([['X', 'X starts'], ['O', 'O starts'], ['random', 'Random']])
const TIMERS = list([[0, 'Off'], [10, '10 seconds'], [20, '20 seconds'], [30, '30 seconds']])
const DEFAULTS = { nameX: 'Player 1', nameO: 'Player 2', size: 3, bestOf: 3, first: 'X', timer: 0, mode: 'pvp', level: 'medium', persona: 'balanced', delay: 600 }
const MODES = list([['pvp', 'Player vs Player'], ['ai', 'Player vs AI']])
const LEVELS = list([['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['unbeatable', 'Unbeatable']])
const PERSONAS = list([['balanced', 'Nova, balanced'], ['aggressive', 'Blaze, aggressive'], ['defensive', 'Warden, defensive'], ['trickster', 'Jinx, unpredictable']])
const NAMES = { balanced: 'Nova', aggressive: 'Blaze', defensive: 'Warden', trickster: 'Jinx' }
const DELAYS = list([[250, 'Fast'], [600, 'Normal'], [1200, 'Slow']])

export default function SetupForm({ onStart }) {
  const [form, setForm] = useState(() => load('setup', DEFAULTS))
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const start = () => {
    const clean = { ...form, nameX: form.nameX.trim() || 'Player 1', nameO: form.nameO.trim() || 'Player 2' }
    save('setup', clean)
    onStart(clean.mode === 'ai' ? { ...clean, nameO: NAMES[clean.persona] } : clean)
  }

  return (
    <>
      <Select label="Opponent" value={form.mode} options={MODES} onChange={(mode) => set({ mode })} />
      <input className="input" aria-label="Name of player X" maxLength={16} value={form.nameX} onChange={(e) => set({ nameX: e.target.value })} />
      {form.mode === 'ai' ? (
        <>
          <Select label="Difficulty" value={form.level} options={LEVELS} onChange={(level) => set({ level })} />
          <Select label="Personality" value={form.persona} options={PERSONAS} onChange={(persona) => set({ persona })} />
          <Select label="AI thinking" value={form.delay} options={DELAYS} onChange={(delay) => set({ delay })} />
        </>
      ) : (
        <input className="input" aria-label="Name of player O" maxLength={16} value={form.nameO} onChange={(e) => set({ nameO: e.target.value })} />
      )}
      <Select label="Board" value={form.size} options={SIZES} onChange={(size) => set({ size })} />
      <Select label="Match" value={form.bestOf} options={SERIES} onChange={(bestOf) => set({ bestOf })} />
      <Select label="First move" value={form.first} options={FIRST} onChange={(first) => set({ first })} />
      <Select label="Turn timer" value={form.timer} options={TIMERS} onChange={(timer) => set({ timer })} />
      <button className="btn" onClick={start}>Start match</button>
    </>
  )
}
