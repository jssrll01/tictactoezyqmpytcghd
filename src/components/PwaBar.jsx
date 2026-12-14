import { useEffect, useState } from 'react'

let installEvent = null
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  installEvent = e
  window.dispatchEvent(new Event('xo-install'))
})

export default function PwaBar() {
  const [install, setInstall] = useState(installEvent)
  const [waiting, setWaiting] = useState(null)

  useEffect(() => {
    const ready = () => setInstall(installEvent)
    window.addEventListener('xo-install', ready)
    window.addEventListener('appinstalled', () => setInstall(null), { once: true })
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        const check = () => { if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting) }
        check()
        reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', check))
      }).catch(() => {})
    }
    return () => window.removeEventListener('xo-install', ready)
  }, [])

  const reload = () => {
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
    waiting.postMessage('skip')
  }
  const add = async () => {
    await install.prompt()
    installEvent = null
    setInstall(null)
  }

  if (!waiting && !install) return null
  return (
    <div className="pwabar">
      <span>{waiting ? 'Update available' : 'Install XO'}</span>
      <button className="btn" onClick={waiting ? reload : add}>{waiting ? 'Reload' : 'Install'}</button>
      {!waiting && <button className="btn ghost" onClick={() => setInstall(null)}>Later</button>}
    </div>
  )
}
