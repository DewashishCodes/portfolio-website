// Helpers for drawing on the canvases that become labels, cards and glows.
import * as T from 'three'
import { ICONS } from '../icons'
import { FONT } from './theme'

// Canvas text is set at 100x and scaled down, since browsers refuse tiny font sizes.
export function text(g, s, size, x, y, color, align = 'left', weight = 600) {
  g.save()
  g.translate(x, y)
  g.scale(0.01, 0.01)
  g.font = `${weight} ${size * 100}px ${FONT}`
  g.letterSpacing = `${-size * 3.5}px`
  g.fillStyle = color
  g.textAlign = align
  g.fillText(s, 0, 0)
  g.restore()
}
export const pill = (g, x, y, w, h, r) => {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
}

export const mark = (g, name, x, y, size, color) => {
  g.save()
  g.translate(x - size / 2, y - size / 2)
  g.scale(size / 24, size / 24)
  g.fillStyle = color
  g.fill(new Path2D(ICONS[name]))
  g.restore()
}

/** A soft round glow, used for halos, watch lume and headlights. */
export const makeGlow = () => {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d'),
    r = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  r.addColorStop(0, '#ffff')
  r.addColorStop(0.35, '#fff9')
  r.addColorStop(0.7, '#fff2')
  r.addColorStop(1, '#fff0')
  g.fillStyle = r
  g.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(c)
}
