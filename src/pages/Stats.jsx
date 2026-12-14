import { useState } from 'react'
import { Lock, Trophy } from 'lucide-react'
import Page from '../components/Page.jsx'
import Select from '../components/Select.jsx'
import CountUp from '../components/CountUp.jsx'
import { Bars, Donut } from '../components/Charts.jsx'
import { readHistory } from '../game/history.js'
import { achievements, activity, playerNames, playerStats, summary } from '../game/stats.js'
import '../components/stats.css'

function Tiles({ items }) {
  return (
    <div className="tiles">
      {items.map(([label, value, suffix]) => (
        <div className="card" key={label}><strong><CountUp value={value} suffix={suffix} /></strong><small>{label}</small></div>
      ))}
    </div>
  )
}

export default function Stats() {
  const [list] = useState(readHistory)
  const names = playerNames(list)
  const [name, setName] = useState(names[0])
  const all = summary(list)
  const me = playerStats(list, name)
  const awards = achievements(list)

  return (
    <Page title="Stats">
      <Tiles items={[['Rounds', all.total], ['Vs AI', all.ai], ['Avg marks', all.average]]} />
      {list.length === 0 && <p className="card muted">Finish a round to see your stats.</p>}
      {list.length > 0 && (
        <>
          <Donut parts={[{ label: 'X wins', value: all.x, color: 'var(--x)' }, { label: 'O wins', value: all.o, color: 'var(--o)' }, { label: 'Draws', value: all.draws, color: 'var(--muted)' }]} />
          <Select label="Player" value={name} options={names.map((n) => ({ value: n, label: n }))} onChange={setName} />
          <Tiles items={[['Win rate', me.rate, '%'], ['Wins', me.wins], ['Losses', me.losses], ['Draws', me.draws], ['Streak', me.current], ['Best streak', me.best]]} />
          <Bars title="Last 7 days" data={activity(list)} />
          <Bars title="By board size" data={all.sizes} />
        </>
      )}
      <h2>Achievements {awards.filter((a) => a.done).length}/{awards.length}</h2>
      {awards.map((a) => (
        <div className={a.done ? 'row award done' : 'row award'} key={a.title}>
          {a.done ? <Trophy size={22} /> : <Lock size={22} />}
          <span>{a.title}<small>{a.text}</small></span>
        </div>
      ))}
    </Page>
  )
}
