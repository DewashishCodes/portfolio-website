import * as T from 'three'

/** Renderer, camera and lights: a soft room for reflections, one window for shadows, one torch for the dark. */
export function createStage(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.outputEncoding = T.sRGBEncoding
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(20, 1, 1, 500),
    root = new T.Group()
  scene.add(root)

  {
    const room = new T.Scene(),
      panel = (w, h, x, y, z, v) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(v, v, v), side: T.DoubleSide }))
        m.position.set(x, y, z)
        m.lookAt(0, 0, 0)
        room.add(m)
      }
    room.background = new T.Color(0.62, 0.58, 0.52)
    panel(20, 8, -4, 14, 10, 4)
    panel(6, 16, -18, 0, 9, 2)
    panel(30, 8, 0, -16, 6, 0.25)
    const pm = new T.PMREMGenerator(renderer)
    scene.environment = pm.fromScene(room, 0.04).texture
    pm.dispose()
  }
  const sun = new T.DirectionalLight('#fff6e6', 0.75)
  sun.position.set(-7, 11, 17)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14, near: 1, far: 50 })
  sun.shadow.radius = 5
  sun.shadow.normalBias = 0.05
  scene.add(sun)
  const torch = new T.SpotLight('#ffe2b8', 0, 0, 0.5, 1, 0)
  scene.add(torch, torch.target)
  return { renderer, scene, camera, root, sun, torch }
}
