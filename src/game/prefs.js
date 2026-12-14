export const DEFAULTS = {
  accent: 'violet', speed: 1, calm: false, xColor: 'violet', oColor: 'amber', mark: 'classic', board: 'tiles',
  bg: 'plain', corner: 'soft', text: 'normal', contrast: false, sound: true, pack: 'soft', volume: 60,
  vibration: true, confetti: true, auto: false, confirmRestart: false, hints: true, avatarX: 'user', avatarO: 'rocket',
}

export const COLORS = {
  violet: '#a78bfa', pink: '#f472b6', amber: '#fbbf24', coral: '#fb7185',
  emerald: '#34d399', cyan: '#22d3ee', white: '#f3f3f6',
}

export function applyPrefs(p) {
  const root = document.documentElement
  for (const key of ['accent', 'mark', 'board', 'bg', 'corner', 'text']) root.dataset[key] = p[key]
  root.toggleAttribute('data-calm', Boolean(p.calm))
  root.toggleAttribute('data-contrast', Boolean(p.contrast))
  root.style.setProperty('--speed', String(1 / (p.speed || 1)))
  root.style.setProperty('--x', COLORS[p.xColor] || COLORS.violet)
  root.style.setProperty('--o', COLORS[p.oColor] || COLORS.amber)
}
