export default function Slider({ label, value, min, max, step, onChange, suffix = 'x' }) {
  return (
    <label className="row column">
      <span className="between"><span>{label}</span><span className="muted">{value}{suffix}</span></span>
      <input className="slider" type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}
