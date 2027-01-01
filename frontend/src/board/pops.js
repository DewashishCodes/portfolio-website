import { TAU } from './math'
import { mark, pill, text } from './paint'
import { INK } from './theme'

/** Cards that pop up behind a plug when you point at it. Returns a way to refresh the GitHub and LeetCode numbers. */
export function createPops({ plugs, print, covers, total, solved }) {
  function pop(id, x, rise, tilt, w, h, draw) {
    const m = print(plugs[id].g, w, h, 0, 0, -0.2 - plugs[id].pops.length * 0.03, draw)
    m.castShadow = true
    m.visible = false
    plugs[id].pops.push({ m, x, rise, tilt, k: 0, v: 0 })
    return m
  }
  const card = (bg, lines) => (c, w, h) => {
    c.fillStyle = bg
    pill(c, 0.03, 0.03, w - 0.06, h - 0.06, 0.22)
    c.fill()
    lines.forEach(([s, size, y, col]) => text(c, s, size, w / 2, y, col || INK, 'center'))
  }
  covers.forEach((_, i) =>
    pop('work', [-1.15, 0, 1.15][i], [2.5, 2.85, 2.5][i], [0.14, 0, -0.14][i], 2.3, 1.36, (c, w, h) => {
      c.fillStyle = '#fff'
      pill(c, 0.02, 0.02, w - 0.04, h - 0.04, 0.14)
      c.fill()
      const im = new Image()
      im.onload = () => {
        c.save()
        pill(c, 0.08, 0.08, w - 0.16, h - 0.16, 0.09)
        c.clip()
        c.drawImage(im, 0.08, 0.08, w - 0.16, h - 0.16)
        c.restore()
        plugs.work.pops[i].m.material.map.needsUpdate = true
      }
      im.src = covers[i]
    }),
  )
  ;[
    ['linkedin', '#0a66c2'],
    ['x', '#000'],
    ['instagram', '#d62f7f'],
    ['mail', INK],
  ].forEach(([n, col], i) =>
    pop('social', (i - 1.5) * 1.05, [1.85, 2.08, 2.08, 1.85][i], 0, 1, 1, (c) => {
      c.fillStyle = '#fff'
      c.beginPath()
      c.arc(0.5, 0.5, 0.48, 0, TAU)
      c.fill()
      mark(c, n, 0.5, 0.5, 0.5, col)
    }),
  )
  const today = Math.round((new Date() - new Date().setHours(0, 0, 0, 0)) / 864e3)
  pop(
    'time',
    0,
    2.65,
    0,
    3.3,
    1.5,
    card('#fff', [
      [`${today}% of today`, 0.56, 0.68],
      ['is already gone', 0.42, 1.16],
    ]),
  )
  const stats = (total, solved) => (c, w, h) => {
    c.fillStyle = '#071512'
    pill(c, 0.03, 0.03, w - 0.06, h - 0.06, 0.22)
    c.fill()
    mark(c, 'github', 0.5, 0.5, 0.44, '#fff')
    mark(c, 'leetcode', 0.5, 1.06, 0.44, '#ffa116')
    text(c, `${total.toLocaleString('en-IN')} contributions`, 0.29, 0.9, 0.62, '#fff')
    text(c, `${solved} solved`, 0.34, 0.9, 1.17, '#fff')
  }
  const code = pop('code', 0, 2.65, 0, 3.5, 1.5, stats(total, solved))
  pop('yap', -1.5, 2.95, 0, 3.6, 1.1, card('#09090b', [['“kal nahi, parso milte hain”', 0.31, 0.66, '#d2e823']]))
  pop(
    'yap',
    -1.5,
    2.95,
    0,
    3.6,
    1.1,
    card('#fff', [
      ['Let’s meet the day after', 0.34, 0.5],
      ['tomorrow.', 0.34, 0.88],
    ]),
  )

  const idea = pop('spare', 0, 2.9, 0, 3.5, 1.1, card(INK, [['Got an idea? Email me', 0.32, 0.66, '#fff']]))
  idea.position.z = 0.5
  return (t, s) => code.redraw(stats(t, s))
}
