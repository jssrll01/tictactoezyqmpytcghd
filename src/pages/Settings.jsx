import { useState } from 'react'
import Page from '../components/Page.jsx'
import Select from '../components/Select.jsx'
import Slider from '../components/Slider.jsx'
import Toggle from '../components/Toggle.jsx'
import Dialog from '../components/Dialog.jsx'
import { AVATARS } from '../components/Avatar.jsx'
import { useToast } from '../components/Toast.jsx'
import { COLORS } from '../game/prefs.js'
import { feedback } from '../lib/feedback.js'
import { load, save } from '../lib/storage.js'
import '../components/game.css'

const cap = (s) => s[0].toUpperCase() + s.slice(1)
const opts = (values) => values.map((value) => ({ value, label: cap(value) }))
const nums = (pairs) => pairs.map(([value, label]) => ({ value, label }))
const SETUP = { nameX: 'Player 1', nameO: 'Player 2', size: 3, bestOf: 3, timer: 0, mode: 'pvp', level: 'medium' }

const LOOK = [['accent', 'Accent theme', ['violet', 'emerald', 'amber', 'rose', 'cyan']], ['xColor', 'X color', Object.keys(COLORS)],
  ['oColor', 'O color', Object.keys(COLORS)], ['mark', 'Symbol style', ['classic', 'bold', 'thin', 'sharp']],
  ['board', 'Board style', ['tiles', 'lines', 'flat', 'circles']], ['bg', 'Background', ['plain', 'gradient', 'dots']],
  ['corner', 'Corners', ['soft', 'sharp', 'round']], ['text', 'Text size', ['small', 'normal', 'large']],
  ['avatarX', 'Avatar X', AVATARS], ['avatarO', 'Avatar O', AVATARS]]
const SWITCHES = [['contrast', 'High contrast'], ['calm', 'Reduce motion'], ['confetti', 'Win celebration'], ['vibration', 'Vibration'],
  ['sound', 'Sounds'], ['hints', 'Show hint button'], ['auto', 'Auto next round'], ['confirmRestart', 'Confirm restart']]

export default function Settings({ settings, update, reset }) {
  const [confirm, setConfirm] = useState(false)
  const [setup, setSetup] = useState(() => load('setup', SETUP))
  const toast = useToast()

  const change = (patch) => {
    const next = { ...setup, ...patch }
    setSetup(next)
    save('setup', next)
  }
  const pick = (key, label, options) => <Select label={label} value={setup[key]} options={options} onChange={(v) => change({ [key]: v })} />

  return (
    <>
      <Page title="Settings">
        <h2 className="section">Players and defaults</h2>
        {['nameX', 'nameO'].map((key) => (
          <input className="input" key={key} aria-label={`Default name ${key.slice(-1)}`} maxLength={16} value={setup[key]} onChange={(e) => change({ [key]: e.target.value })} />
        ))}
        {pick('mode', 'Default mode', nums([['pvp', 'Player vs Player'], ['ai', 'Player vs AI']]))}
        {pick('level', 'Default difficulty', opts(['easy', 'medium', 'hard', 'unbeatable']))}
        {pick('size', 'Default board', nums([[3, '3 x 3'], [4, '4 x 4'], [5, '5 x 5']]))}
        {pick('bestOf', 'Default match', nums([[1, 'Single round'], [3, 'Best of 3'], [5, 'Best of 5'], [7, 'Best of 7']]))}
        {pick('timer', 'Default timer', nums([[0, 'Off'], [10, '10 seconds'], [20, '20 seconds'], [30, '30 seconds']]))}
        <h2 className="section">Appearance</h2>
        {LOOK.map(([key, label, values]) => (
          <Select key={key} label={label} value={settings[key]} options={opts(values)} onChange={(v) => update({ [key]: v })} />
        ))}
        <h2 className="section">Feel</h2>
        <Slider label="Animation speed" value={settings.speed} min={0.5} max={2} step={0.25} onChange={(speed) => update({ speed })} />
        {SWITCHES.map(([key, label]) => <Toggle key={key} label={label} checked={settings[key]} onChange={(v) => update({ [key]: v })} />)}
        <Select label="Sound pack" value={settings.pack} options={opts(['soft', 'retro', 'bell'])} onChange={(pack) => update({ pack })} />
        <Slider label="Volume" suffix="%" value={settings.volume} min={0} max={100} step={10} onChange={(volume) => update({ volume })} />
        <button className="btn ghost" onClick={() => feedback('win')}>Test sound</button>
        <button className="btn ghost" onClick={() => setConfirm(true)}>Reset all data</button>
      </Page>
      {confirm && (
        <Dialog title="Reset all data?" text="This removes settings, history and saved games." confirmLabel="Reset"
          onCancel={() => setConfirm(false)}
          onConfirm={() => { reset(); setSetup({ ...SETUP }); setConfirm(false); toast('All data reset') }} />
      )}
    </>
  )
}
