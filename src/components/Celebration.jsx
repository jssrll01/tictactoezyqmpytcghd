const COLORS = ['var(--accent)', 'var(--x)', 'var(--o)', 'var(--text)']

export default function Celebration() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLORS[i % 4], animationDelay: `${(i % 7) * 0.08}s` }} />
      ))}
    </div>
  )
}
