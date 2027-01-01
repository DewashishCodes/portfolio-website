import * as T from 'three'
import { block } from './block'
import { TAU, V } from './math'
import { text } from './paint'
import { COLORS, INK, SHADE } from './theme'

/** Every plug on the board, plus the moving parts other modules animate. */
export function createPlugs({ root, maker, glow, levels, projects }) {
  const { plastic, put, print, own } = maker
  const plugs = {},
    hits = []
  const PINS = [
    [0, 0.46, 0.19],
    [-0.44, -0.34, 0.14],
    [0.44, -0.34, 0.14],
  ]
  // The face of a three-pin socket, earth hole on top.
  function socket(g, y0 = 0) {
    put(g, block(2.1, 2.1, 0.05, 0.42, 0.02), plastic('#efe9dc', 0.6)).castShadow = false
    for (const [x, y, rad] of PINS)
      put(g, new T.CylinderGeometry(rad, rad, 0.03, 24), plastic('#2a211c', 0.8), x, y + y0, 0.03).rotation.x = Math.PI / 2
  }
  function plug(id, w, h, d, r, body) {
    const g = new T.Group()
    root.add(g)
    const p = (plugs[id] = {
      id,
      g,
      w,
      h,
      d,
      mats: [],
      home: V(0, 0, 0),
      off: V(0, 0, 0),
      vel: V(0, 0, 0),
      aim: V(0, 0, 0),
      tx: 0,
      ty: 0,
      power: 1,
      glow: 0,
      press: 0,
      pops: [],
      pull: id != 'power' && id != 'spare',
    })
    own(p)
    const hit = new T.Mesh(new T.BoxGeometry(w, h, d + 0.3), new T.MeshBasicMaterial({ visible: false }))
    hit.plug = id
    g.add(hit)
    hits.push(hit)
    if (p.pull) {
      put(g, block(w, h, d, r, 0.2), COLORS[id])
      put(g, block(w - 0.5, h - 0.5, 0.1, Math.max(0.1, r - 0.25), 0.03), COLORS[id], 0, 0, -d / 2 - 0.03)
      // Three round pins, earth on top, and the socket they leave behind.
      p.socket = new T.Group()
      root.add(p.socket)
      own(null)
      socket(p.socket)
      for (const [x, y, rad] of PINS) {
        put(g, new T.CylinderGeometry(rad * 0.8, rad * 0.8, 0.8, 20), plastic('#e2b04a', 0.25, 1), x, y, -d / 2 - 0.38).rotation.x = Math.PI / 2
      }
      own(p)
    }
    body(g, d / 2, p)
    own(null)
  }
  plug('work', 3.4, 3.4, 1.05, 0.55, (g, z) =>
    print(g, 3.4, 3.4, 0, 0, z + 0.01, (c) => {
      text(c, 'Work', 1.25, 0.3, 2.98, '#fff')
      text(c, `${projects} projects`, 0.4, 0.36, 0.72, '#fff', 'left', 500)
    }),
  )
  plug('social', 3.9, 2.5, 0.95, 1.25, (g, z) => print(g, 3.9, 2.5, 0, 0, z + 0.01, (c) => text(c, 'Social', 1.15, 1.95, 1.62, '#fff', 'center')))
  const hands = [],
    lume = new T.Color('#5dffc0')
  let dial, zone
  plug('time', 3.5, 3.5, 0.9, 1.75, (g, z) => {
    put(g, new T.TorusGeometry(1.56, 0.07, 12, 72), plastic('#3a322c', 0.3), 0, 0, z)
    dial = print(g, 3.5, 3.5, 0, 0, z + 0.012, (c) => {
      c.translate(1.75, 1.75)
      for (let i = 0; i < 60; i++) {
        c.save()
        c.rotate((i / 60) * TAU)
        c.fillStyle = i % 5 ? '#8f857b' : '#fff'
        const b = i % 5 ? 0.02 : 0.07,
          l = i % 5 ? 0.1 : 0.24
        c.fillRect(-b / 2, -1.42, b, l)
        c.restore()
      }
    })
    zone = print(g, 1, 0.5, 0, -0.72, z + 0.014, (c) => text(c, 'IST', 0.3, 0.5, 0.33, '#fff', 'center'))
    for (const [w, l, dz, day] of [
      [0.17, 0.85, 0.05, '#effff6'],
      [0.12, 1.22, 0.09, '#effff6'],
      [0.045, 1.34, 0.13, '#ffb915'],
    ]) {
      const h = new T.Group(),
        m = new T.Mesh(block(w, l + 0.2, 0.03, w / 2, 0.01), new T.MeshBasicMaterial({ color: day }))
      h.position.z = z + dz
      g.add(h)
      m.position.y = (l - 0.2) / 2
      m.castShadow = true
      h.add(m)
      // Lume: the hand itself turns green in the dark and throws a soft halo.
      const halo = new T.Mesh(
        new T.PlaneGeometry(w + 0.55, l + 0.6),
        new T.MeshBasicMaterial({ map: glow, color: lume, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }),
      )
      halo.position.set(0, l / 2, -0.01)
      h.add(halo)
      hands.push({ h, m, halo, day: new T.Color(day) })
    }
    const cap = new T.Mesh(new T.CircleGeometry(0.11, 28), new T.MeshBasicMaterial({ color: '#ffb915' }))
    cap.position.z = z + 0.17
    g.add(cap)
  })
  const cells = []
  plug('code', 3.4, 3.5, 1.1, 0.42, (g, z) => {
    // A little desktop computer. Its screen shows the last 32 days of real contributions.
    put(g, block(2.86, 1.96, 0.1, 0.26, 0.04), '#0a5c56', 0, 0.5, z + 0.01)
    put(g, block(2.6, 1.7, 0.08, 0.2, 0.03), '#071512', 0, 0.5, z + 0.05)
    ;[...levels.slice(-32)].forEach((l, i) => {
      const m = new T.Mesh(block(0.23, 0.23, 0.05, 0.06, 0.02), new T.MeshBasicMaterial({ color: SHADE[l] }))
      m.position.set(-0.98 + (i % 8) * 0.28, 0.92 - Math.floor(i / 8) * 0.28, z + 0.11)
      m.base = z + 0.11
      g.add(m)
      cells.push(m)
    })
    print(g, 2, 0.9, -0.58, -1.08, z + 0.01, (c) => text(c, 'Code', 0.8, 0.12, 0.68, '#fff'))
    put(g, block(1.05, 0.13, 0.06, 0.06, 0.02), '#06403b', 0.95, -0.98, z + 0.01)
    put(g, block(0.17, 0.1, 0.06, 0.04, 0.02), '#d2e823', 1.38, -1.28, z + 0.02)
  })
  const bars = [],
    grip = {}
  plug('yap', 2.45, 4, 1, 0.5, (g, z) => {
    // A walkie-talkie in Yap's lime and ink: rubber rails, aerial, channel knob and a talk key on the side.
    put(g, block(2.72, 3.1, 0.72, 0.4, 0.12), '#17171a', 0, -0.15, 0)
    grip.aerial = new T.Group()
    grip.aerial.position.set(0.72, 2, 0.05)
    g.add(grip.aerial)
    put(grip.aerial, new T.CylinderGeometry(0.2, 0.24, 0.3, 24), '#17171a', 0, 0.1)
    put(grip.aerial, new T.CylinderGeometry(0.1, 0.15, 1, 20), '#17171a', 0, 0.7)
    put(grip.aerial, new T.SphereGeometry(0.12, 20, 14), '#17171a', 0, 1.2)
    const knob = new T.Group()
    knob.position.set(-0.55, 2.1, 0.05)
    g.add(knob)
    put(knob, new T.CylinderGeometry(0.3, 0.33, 0.32, 14), '#17171a')
    grip.knob = knob
    grip.key = put(g, block(0.22, 1.05, 0.46, 0.1, 0.05), '#e8431c', -1.42, 0.45, 0)
    put(g, block(1.8, 0.96, 0.1, 0.2, 0.04), '#09090b', 0, 1.2, z + 0.02)
    for (let i = 0; i < 9; i++) {
      const m = new T.Mesh(block(0.085, 0.6, 0.06, 0.04, 0.02), new T.MeshBasicMaterial({ color: '#d2e823' }))
      m.position.set((i - 4) * 0.165, 1.2, z + 0.09)
      g.add(m)
      bars.push(m)
    }
    for (let i = 0; i < 4; i++)
      put(g, block(1.5 - (i == 3 ? 0.5 : 0), 0.1, 0.05, 0.05, 0.02), '#17171a', i == 3 ? -0.25 : 0, 0.42 - i * 0.24, z + 0.005)
    print(g, 2.45, 1.3, 0, -1.15, z + 0.01, (c) => text(c, 'Yap', 1.08, 1.22, 0.85, '#09090b', 'center', 700))
  })
  let rocker
  plug('power', 1.3, 2, 0.14, 0.28, (g) => {
    put(g, block(1.3, 2, 0.16, 0.26, 0.05), '#2a211c')
    rocker = new T.Group()
    rocker.position.z = 0.08
    g.add(rocker)
    put(rocker, block(1, 1.68, 0.36, 0.14, 0.08), COLORS.power)
    print(rocker, 1, 1.68, 0, 0, 0.19, (c) => {
      c.fillStyle = '#fff'
      c.fillRect(0.465, 0.26, 0.07, 0.32)
      c.strokeStyle = '#fff'
      c.lineWidth = 0.07
      c.beginPath()
      c.arc(0.5, 1.24, 0.15, 0, TAU)
      c.stroke()
    })
  })

  // The one free socket. It emails me.
  plug('spare', 2.1, 2.1, 0.06, 0.42, (g) => {
    socket(g, 0.2)
    print(g, 2.1, 0.6, 0, -0.72, 0.05, (c) => text(c, 'Your idea', 0.36, 1.05, 0.36, INK, 'center'))
  })
  return { plugs, hits, hands, lume, dial, zone, cells, bars, grip, rocker }
}
