import { useEffect, useRef, useState } from 'react'

export default function CountUp({ value, suffix = '' }) {
  const [shown, setShown] = useState(0)
  const last = useRef(0)

  useEffect(() => {
    const still = document.documentElement.hasAttribute('data-calm') || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const from = last.current
    const begin = performance.now()
    let id
    const tick = (now) => {
      const p = still ? 1 : Math.min(1, Math.max(0, now - begin) / 500)
      last.current = Math.round(from + (value - from) * p)
      setShown(last.current)
      if (p < 1) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [value])

  return <>{shown}{suffix}</>
}
