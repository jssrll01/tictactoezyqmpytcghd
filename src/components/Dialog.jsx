import { useEffect, useRef } from 'react'

export default function Dialog({ title, text, confirmLabel, onConfirm, onCancel }) {
  const cancel = useRef(null)

  useEffect(() => { cancel.current.focus() }, [])

  return (
    <div className="overlay" onClick={onCancel} onKeyDown={(e) => { if (e.key === 'Escape') onCancel() }}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        <p className="muted">{text}</p>
        <div className="between">
          <button ref={cancel} className="btn ghost" onClick={onCancel}>Cancel</button>
          <button className="btn" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}
