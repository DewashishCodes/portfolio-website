import * as T from 'three'
import { TAU, V } from './math'
import { COLORS } from './theme'

/** Cables: each is a chain of points with gravity, drawn as a tube. */
export function createCables({ root, plugs, maker }) {
  const { put, own } = maker
  const LINKS = 16,
    RINGS = 40,
    SIDES = 10,
    FLOOR = -13
  const cables = [
    ['work', -1.3],
    ['social', 1.1],
    ['time', -0.9],
    ['code', 1.4],
    ['yap', 1.7],
  ].map(([id, lean]) => {
    const p = plugs[id]
    own(p)
    const geo = new T.BufferGeometry(),
      idx = [],
      count = (RINGS + 1) * (SIDES + 1)
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(count * 3), 3))
    geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(count * 3), 3))
    for (let i = 0; i < RINGS; i++)
      for (let j = 0; j < SIDES; j++) {
        const a = i * (SIDES + 1) + j,
          b = a + SIDES + 1
        idx.push(a, a + 1, b, b, a + 1, b + 1)
      }
    geo.setIndex(idx)
    const mesh = put(root, geo, COLORS[id])
    mesh.frustumCulled = false
    const boot = new T.Group()
    boot.position.y = -p.h / 2 - 0.2
    p.g.add(boot)
    for (let i = 0; i < 4; i++) put(boot, new T.CylinderGeometry(0.27 - i * 0.025, 0.25 - i * 0.025, 0.13, 24), COLORS[id], 0, 0.08 - i * 0.15)
    own(null)
    return { p, lean, geo, mesh, boot, pts: null, curve: new T.CatmullRomCurve3([]) }
  })
  const _a = V(0, 0, 0),
    _t = V(0, 0, 0),
    _n = V(0, 0, 0),
    _b = V(0, 0, 0)
  function swing(c, dt) {
    const top = c.p.g.localToWorld(_a.set(0, -c.p.h / 2 - 0.55, 0)).clone()
    root.worldToLocal(top)
    const end = V(c.p.home.x + c.lean, FLOOR, 0.2),
      rest = ((c.p.home.y - c.p.h / 2 - 0.55 - FLOOR) * 1.05) / (LINKS - 1)
    if (!c.pts)
      c.pts = Array.from({ length: LINKS }, (_, i) => {
        const now = top.clone().lerp(end, i / (LINKS - 1))
        return { now, old: now.clone() }
      })
    for (let s = 0; s < 2; s++) {
      const h = dt / 2
      for (const q of c.pts) {
        _t.copy(q.now).sub(q.old).multiplyScalar(0.975)
        q.old.copy(q.now)
        q.now.add(_t)
        q.now.y -= 22 * h * h
      }
      for (let k = 0; k < 18; k++) {
        c.pts[0].now.copy(top)
        c.pts[1].now.set(top.x, top.y - rest, top.z)
        c.pts[LINKS - 1].now.copy(end)
        for (let i = 1; i < LINKS - 1; i++) {
          const a = c.pts[i].now,
            b = c.pts[i + 1].now
          _t.copy(b).sub(a)
          const l = _t.length() || 1e-4
          _t.multiplyScalar((l - rest) / l / 2)
          a.add(_t)
          b.sub(_t)
        }
      }
    }
    c.curve.points = c.pts.map((q) => q.now)
    const P = c.geo.attributes.position,
      N = c.geo.attributes.normal
    let o = 0
    for (let i = 0; i <= RINGS; i++) {
      c.curve.getPoint(i / RINGS, _a)
      c.curve.getTangent(i / RINGS, _t)
      _n.set(0, 0, 1).addScaledVector(_t, -_t.z).normalize()
      _b.crossVectors(_t, _n)
      for (let j = 0; j <= SIDES; j++, o++) {
        const a = (j / SIDES) * TAU,
          x = Math.cos(a),
          y = Math.sin(a),
          nx = _n.x * x + _b.x * y,
          ny = _n.y * x + _b.y * y,
          nz = _n.z * x + _b.z * y
        N.setXYZ(o, nx, ny, nz)
        P.setXYZ(o, _a.x + nx * 0.15, _a.y + ny * 0.15, _a.z + nz * 0.15)
      }
    }
    P.needsUpdate = N.needsUpdate = true
  }
  return { cables, swing }
}
