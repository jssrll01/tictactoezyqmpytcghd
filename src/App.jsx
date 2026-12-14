import { useEffect, useState } from 'react'
import './ui.css'
import './prefs.css'
import { DEFAULTS, applyPrefs } from './game/prefs.js'
import BottomNav from './components/BottomNav.jsx'
import PwaBar from './components/PwaBar.jsx'
import { ToastProvider } from './components/Toast.jsx'
import Home from './pages/Home.jsx'
import Play from './pages/Play.jsx'
import History from './pages/History.jsx'
import Stats from './pages/Stats.jsx'
import Settings from './pages/Settings.jsx'
import { load, save } from './lib/storage.js'

const PAGES = { home: Home, play: Play, history: History, stats: Stats, settings: Settings }
const readTab = () => {
  const id = window.location.hash.slice(1)
  return Object.hasOwn(PAGES, id) ? id : 'home'
}

export default function App() {
  const [tab, setTab] = useState(readTab)
  const [settings, setSettings] = useState(() => load('settings', DEFAULTS))

  useEffect(() => {
    const sync = () => { setTab(readTab()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    applyPrefs(settings)
    save('settings', settings)
  }, [settings])

  const go = (id) => { window.location.hash = id }
  const update = (patch) => setSettings((s) => ({ ...s, ...patch }))
  const reset = () => {
    try {
      Object.keys(localStorage).filter((k) => k.startsWith('xo:')).forEach((k) => localStorage.removeItem(k))
    } catch {
      return
    }
    setSettings({ ...DEFAULTS })
  }
  const Current = PAGES[tab]

  return (
    <ToastProvider>
      <Current key={tab} go={go} settings={settings} update={update} reset={reset} />
      <BottomNav tab={tab} go={go} />
      <PwaBar />
    </ToastProvider>
  )
}
