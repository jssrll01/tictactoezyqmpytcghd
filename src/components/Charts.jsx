import './stats.css'

export function Donut({ parts }) {
  const total = parts.reduce((sum, p) => sum + p.value, 0) || 1
  let offset = 0
  return (
    <div className="card donut">
      <svg viewBox="0 0 42 42" role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(', ')}>
        <circle cx="21" cy="21" r="16" stroke="var(--line)" />
        {parts.map((p) => {
          const size = (p.value / total) * 100
          const start = offset
          offset += size
          return <circle key={p.label} cx="21" cy="21" r="16" pathLength="100" stroke={p.color} strokeDasharray={`${size} ${100 - size}`} strokeDashoffset={-start} />
        })}
      </svg>
      <ul>{parts.map((p) => <li key={p.label}><i style={{ background: p.color }} />{p.label}: {p.value}</li>)}</ul>
    </div>
  )
}

export function Bars({ title, data }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <div className="card">
      <h3>{title}</h3>
      <div className="bars">
        {data.map((d, i) => (
          <div key={i}>
            <small>{d.value}</small>
            <span><b style={{ transform: `scaleY(${d.value / max})` }} /></span>
            <small className="muted">{d.label}</small>
          </div>
        ))}
      </div>
    </div>
  )
}
