import { ChartColumn, Gamepad2, History, House, Settings } from 'lucide-react'

const ITEMS = [
  ['home', 'Home', House],
  ['play', 'Play', Gamepad2],
  ['history', 'History', History],
  ['stats', 'Stats', ChartColumn],
  ['settings', 'Settings', Settings],
]

export default function BottomNav({ tab, go }) {
  return (
    <nav className="nav">
      {ITEMS.map(([id, label, Icon]) => (
        <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>
          <Icon size={22} />
          {label}
        </button>
      ))}
    </nav>
  )
}
