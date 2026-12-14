const stop = (e) => e.preventDefault()
const isField = (node) => Boolean(node?.closest?.('input, textarea'))

export function guard() {
  document.addEventListener('contextmenu', stop)
  document.addEventListener('gesturestart', stop)
  document.addEventListener('selectstart', (e) => { if (!isField(e.target.parentElement || e.target)) stop(e) })
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) stop(e) }, { passive: false })
  document.addEventListener('wheel', (e) => { if (e.ctrlKey) stop(e) }, { passive: false })
  document.addEventListener('keydown', (e) => {
    const key = e.key.toUpperCase()
    const mod = e.ctrlKey || e.metaKey
    if (key === 'F12' || (mod && (e.shiftKey || e.altKey) && ['I', 'J', 'C'].includes(key)) || (mod && key === 'U')) stop(e)
  })
}
