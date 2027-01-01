import * as T from 'three'
import { pill, text } from './paint'
import { INK } from './theme'

/** A small die-cast roadster with turning wheels, headlights and a label. */
export function buildCar(root, { plastic, put, print }, glow, hits) {
  const g = new T.Group(),
    wheels = []
  root.add(g)
  const side = new T.Shape()
  side.moveTo(-1.02, 0.1)
  side.lineTo(-1.04, 0.4)
  side.bezierCurveTo(-0.8, 0.48, -0.62, 0.5, -0.45, 0.58)
  side.bezierCurveTo(-0.2, 0.7, 0.1, 0.7, 0.35, 0.52)
  side.bezierCurveTo(0.6, 0.42, 0.9, 0.4, 1.04, 0.26)
  side.lineTo(1.02, 0.1)
  side.lineTo(-1.02, 0.1)
  const body = new T.ExtrudeGeometry(side, {
    depth: 0.62,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.07,
    bevelSegments: 4,
    curveSegments: 18,
  })
  body.translate(0, 0, -0.31)
  put(g, body, plastic('#d3122a', 0.18, 0.25))
  const pane = new T.Shape()
  pane.moveTo(-0.5, 0.44)
  pane.bezierCurveTo(-0.25, 0.66, 0.08, 0.67, 0.36, 0.44)
  pane.lineTo(-0.5, 0.44)
  put(g, new T.ExtrudeGeometry(pane, { depth: 0.78, bevelEnabled: false, curveSegments: 14 }), plastic('#14161a', 0.12), 0, 0, -0.39)
  put(g, new T.BoxGeometry(2, 0.07, 0.8), plastic('#17171a', 0.6), 0, 0.09)
  put(g, new T.BoxGeometry(0.9, 0.05, 0.78), plastic('#ffffff', 0.4), -0.02, 0.26, 0)
  for (const x of [-0.64, 0.64])
    for (const zz of [-0.34, 0.34]) {
      const w = new T.Group()
      w.position.set(x, 0.2, zz)
      g.add(w)
      const t = put(w, new T.CylinderGeometry(0.2, 0.2, 0.16, 28), plastic('#141416', 0.7))
      t.rotation.x = Math.PI / 2
      const d = put(w, new T.CylinderGeometry(0.125, 0.125, 0.18, 5), plastic('#f2c14a', 0.25, 1))
      d.rotation.x = Math.PI / 2
      wheels.push(w)
    }
  const beam = new T.Mesh(
    new T.PlaneGeometry(3.4, 1.1),
    new T.MeshBasicMaterial({ map: glow, color: '#ffe7b0', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }),
  )
  beam.position.set(2, 0.26, 0.1)
  g.add(beam)
  const hit = new T.Mesh(new T.BoxGeometry(2.3, 1.05, 1), new T.MeshBasicMaterial({ visible: false }))
  hit.position.y = 0.4
  hit.plug = 'car'
  g.add(hit)
  hits.push(hit)
  const tag = print(g, 3.9, 0.74, 0, 1.3, 0.3, (c, w, h) => {
    c.fillStyle = INK
    pill(c, 0.02, 0.02, w - 0.04, h - 0.04, 0.35)
    c.fill()
    text(c, 'Tap to play, flick to jump', 0.33, w / 2, 0.48, '#fff', 'center')
  })
  tag.visible = false

  return { g, wheels, beam, tag }
}
