import * as T from 'three'

// A rounded block with smooth edges: walk round the outline, once per step of the edge curve.
export function block(w, h, d, r, edge = 0.14) {
  r = Math.min(r, w / 2, h / 2)
  edge = Math.min(edge, r, d / 2)
  const outline = [],
    pos = [],
    nor = [],
    idx = [],
    STEP = 16,
    CURVE = 7
  ;[
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ].forEach(([sx, sy], q) => {
    for (let i = 0; i <= STEP; i++) {
      const a = ((q + i / STEP) * Math.PI) / 2
      outline.push([sx * (w / 2 - r), sy * (h / 2 - r), Math.cos(a), Math.sin(a)])
    }
  })
  const rings = []
  for (let i = 0; i <= CURVE; i++) rings.push([-1, i / CURVE])
  for (let i = CURVE; i >= 0; i--) rings.push([1, i / CURVE])
  const n = outline.length
  for (const [side, k] of rings) {
    const a = (k * Math.PI) / 2,
      s = Math.sin(a),
      c = Math.cos(a),
      z = side * (d / 2 - edge + edge * c),
      reach = r - edge + edge * s
    for (const [cx, cy, nx, ny] of outline) {
      pos.push(cx + nx * reach, cy + ny * reach, z)
      nor.push(nx * s, ny * s, side * c)
    }
  }
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const i2 = (i + 1) % n,
        a = j * n + i,
        b = j * n + i2
      idx.push(a, b, b + n, a, b + n, a + n)
    }
  for (const [j, side] of [
    [0, -1],
    [rings.length - 1, 1],
  ]) {
    const c = pos.length / 3
    pos.push(0, 0, (side * d) / 2)
    nor.push(0, 0, side)
    for (let i = 0; i < n; i++) {
      const a = j * n + i,
        b = j * n + ((i + 1) % n)
      side > 0 ? idx.push(c, a, b) : idx.push(c, b, a)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  g.setIndex(idx)
  return g
}
