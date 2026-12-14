import { load } from './storage.js'
import { DEFAULTS } from '../game/prefs.js'

const TUNES = { move: [440], win: [523, 659, 784], draw: [330, 262] }
const WAVES = { soft: 'sine', retro: 'square', bell: 'triangle' }
let ctx

export function feedback(kind) {
  const p = load('settings', DEFAULTS)
  try {
    if (p.vibration) navigator.vibrate?.(kind === 'move' ? 15 : [40, 60, 80])
    if (!p.sound || !p.volume) return
    ctx = ctx || new AudioContext()
    ctx.resume()
    TUNES[kind].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const at = ctx.currentTime + i * 0.11
      osc.type = WAVES[p.pack] || 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(p.volume / 500, at)
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.18)
      osc.connect(gain).connect(ctx.destination)
      osc.start(at)
      osc.stop(at + 0.2)
    })
  } catch {
    ctx = undefined
  }
}
