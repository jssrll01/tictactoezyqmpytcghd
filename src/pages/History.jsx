import { useRef, useState } from 'react'
import { Download, Trash2, Upload } from 'lucide-react'
import Page from '../components/Page.jsx'
import Select from '../components/Select.jsx'
import Dialog from '../components/Dialog.jsx'
import Replay from '../components/Replay.jsx'
import { useToast } from '../components/Toast.jsx'
import { exportHistory, merge, parseImport, readHistory, writeHistory } from '../game/history.js'
import '../components/history.css'
import '../components/game.css'

const list = (pairs) => pairs.map(([value, label]) => ({ value, label }))
const MODES = list([['all', 'All'], ['pvp', 'Player vs Player'], ['ai', 'Player vs AI']])
const RESULTS = list([['all', 'All'], ['X', 'X won'], ['O', 'O won'], ['draw', 'Draw']])
const SIZES = list([['all', 'All'], [3, '3 x 3'], [4, '4 x 4'], [5, '5 x 5']])
const SORTS = list([['new', 'Newest first'], ['old', 'Oldest first']])
const START = { mode: 'all', winner: 'all', size: 'all', sort: 'new', query: '' }

export default function History() {
  const [matches, setMatches] = useState(readHistory)
  const [filter, setFilter] = useState(START)
  const [shown, setShown] = useState(20)
  const [open, setOpen] = useState(null)
  const [target, setTarget] = useState(null)
  const file = useRef(null)
  const toast = useToast()

  const set = (patch) => { setFilter({ ...filter, ...patch }); setShown(20) }
  const store = (next) => {
    if (!writeHistory(next)) return toast('Could not save')
    setMatches(next)
    return true
  }

  const query = filter.query.trim().toLowerCase()
  const visible = matches.filter((r) =>
    (filter.mode === 'all' || r.mode === filter.mode) &&
    (filter.winner === 'all' || r.winner === filter.winner) &&
    (filter.size === 'all' || r.setup.size === filter.size) &&
    `${r.setup.nameX} ${r.setup.nameO}`.toLowerCase().includes(query))
  if (filter.sort === 'old') visible.reverse()

  const importFile = async (e) => {
    const picked = e.target.files[0]
    e.target.value = ''
    if (!picked || picked.size > 1000000) return picked && toast('File is too large')
    const incoming = parseImport(await picked.text())
    if (!incoming?.length) return toast('No valid matches in that file')
    if (store(merge(matches, incoming))) toast(`Imported ${incoming.length} matches`)
    return true
  }

  const remove = () => {
    if (store(target === 'all' ? [] : matches.filter((r) => r.id !== target))) toast('Deleted')
    setTarget(null)
  }

  const title = (r) => (r.winner === 'draw' ? 'Draw' : `${r.winner === 'X' ? r.setup.nameX : r.setup.nameO} won`)

  return (
    <>
      <Page title="History">
        {open ? <Replay record={open} onClose={() => setOpen(null)} /> : (
          <>
            <input className="input" aria-label="Search by player name" placeholder="Search player" value={filter.query} onChange={(e) => set({ query: e.target.value })} />
            <Select label="Mode" value={filter.mode} options={MODES} onChange={(mode) => set({ mode })} />
            <Select label="Result" value={filter.winner} options={RESULTS} onChange={(winner) => set({ winner })} />
            <Select label="Board" value={filter.size} options={SIZES} onChange={(size) => set({ size })} />
            <Select label="Sort" value={filter.sort} options={SORTS} onChange={(sort) => set({ sort })} />
            <p className="muted">{visible.length} of {matches.length} matches</p>
            {visible.slice(0, shown).map((r) => (
              <div className="match" key={r.id}>
                <button className="row" onClick={() => setOpen(r)}>
                  <span>
                    {title(r)}
                    <small>{r.setup.nameX} vs {r.setup.nameO}, {r.setup.size} x {r.setup.size}</small>
                    <small>{new Date(r.id).toLocaleString()}</small>
                  </span>
                </button>
                <button className="row icon" aria-label="Delete match" onClick={() => setTarget(r.id)}><Trash2 size={18} /></button>
              </div>
            ))}
            {visible.length > shown && <button className="btn ghost" onClick={() => setShown(shown + 20)}>Show more</button>}
            <button className="row" disabled={!matches.length} onClick={() => exportHistory(matches)}><span>Export JSON</span><Download size={18} /></button>
            <button className="row" onClick={() => file.current.click()}><span>Import JSON</span><Upload size={18} /></button>
            <input ref={file} type="file" accept="application/json,.json" hidden onChange={importFile} />
            {matches.length > 0 && <button className="btn ghost" onClick={() => setTarget('all')}>Clear history</button>}
          </>
        )}
      </Page>
      {target !== null && (
        <Dialog title={target === 'all' ? 'Clear all history?' : 'Delete this match?'} text="This cannot be undone." confirmLabel="Delete"
          onCancel={() => setTarget(null)} onConfirm={remove} />
      )}
    </>
  )
}
