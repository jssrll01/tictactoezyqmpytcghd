import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export default function Select({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const current = options.find((o) => o.value === value) || options[0]

  useEffect(() => {
    if (!open) return undefined
    const away = (e) => { if (!box.current.contains(e.target)) setOpen(false) }
    const key = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <div ref={box}>
      <button className="row" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>{label}</span>
        <span className="value">{current.label}<ChevronDown size={18} /></span>
      </button>
      {open && (
        <div className="menu">
          {options.map((o) => (
            <button key={o.value} className="row" aria-pressed={o.value === value}
              onClick={() => { onChange(o.value); setOpen(false) }}>
              <span>{o.label}</span>
              {o.value === value && <Check size={18} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
