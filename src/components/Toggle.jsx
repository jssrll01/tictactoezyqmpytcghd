export default function Toggle({ label, checked, onChange }) {
  return (
    <button className="row" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
      <span>{label}</span>
      <span className="track"><span className="knob" /></span>
    </button>
  )
}
