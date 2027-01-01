import * as T from 'three'

// Makes meshes. While a plug "owns" the maker, new plastic is recorded on it so the plug can lose power or light up.
export function createMaker() {
  const surfaces = []
  let owner = null
  function plastic(color, rough = 0.42, metal = 0) {
    const m = new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal })
    surfaces.push(m)
    if (owner && !metal) owner.mats.push({ m, live: m.color.clone(), dead: new T.Color('#9b9894'), lit: new T.Color(color) })
    return m
  }
  function put(parent, geo, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, typeof mat == 'string' ? plastic(mat) : mat)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = true
    parent.add(m)
    return m
  }
  function print(parent, w, h, x, y, z, draw, res = 200) {
    const c = document.createElement('canvas')
    c.width = w * res
    c.height = h * res
    const g = c.getContext('2d')
    g.scale(res, res)
    draw(g, w, h)
    const t = new T.CanvasTexture(c)
    t.encoding = T.sRGBEncoding
    t.anisotropy = 8
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.02 }))
    m.position.set(x, y, z)
    parent.add(m)
    m.redraw = (next) => {
      g.clearRect(0, 0, w, h)
      next(g, w, h)
      t.needsUpdate = true
    }
    return m
  }
  return {
    surfaces,
    plastic,
    put,
    print,
    own: (p) => {
      owner = p
    },
  }
}
