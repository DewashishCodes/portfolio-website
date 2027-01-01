// Small synthesised clicks. Silent until the visitor has touched the page, as browsers require.
let audio = null
let touched = false
const touch = () => {
  touched = true
}
addEventListener('pointerdown', touch, { capture: true, once: true })
addEventListener('keydown', touch, { capture: true, once: true })

function note(from, to, length, type, volume) {
  if (!touched) return
  try {
    audio ||= new AudioContext()
    const t = audio.currentTime
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(from, t)
    osc.frequency.exponentialRampToValueAtTime(to, t + length)
    gain.gain.setValueAtTime(volume, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
    osc.connect(gain).connect(audio.destination)
    osc.start()
    osc.stop(t + length)
  } catch {} // sound is a nicety; never let it break a click
}

const thud = () => {
  note(190, 65, 0.1, 'triangle', 0.35)
  note(1500, 400, 0.02, 'square', 0.04)
}

export const sound = {
  plug: thud,
  bump: thud,
  land: thud,
  jump: () => note(180, 720, 0.28, 'sawtooth', 0.05),
  pull: () => note(130, 380, 0.08, 'triangle', 0.2),
  press: () => note(300, 120, 0.06, 'triangle', 0.2),
  flip: () => {
    note(1600, 500, 0.02, 'square', 0.06)
    note(170, 70, 0.08, 'triangle', 0.3)
  },
}
