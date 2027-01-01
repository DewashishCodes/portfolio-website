import * as T from 'three'
import { createCables } from './cables'
import { createCar, stepCar } from './car'
import { buildCar } from './carModel'
import { createMaker } from './maker'
import { V, TAU, clamp, mix, soft } from './math'
import { makeGlow } from './paint'
import { createPlugs } from './plugs'
import { createPops } from './pops'
import { attachPointer } from './pointer'
import { createStage } from './stage'
import { BOARD_Z, GLOW, ORDER, SHADE } from './theme'
import { buildWall } from './wall'

T.ColorManagement.legacyMode = false

/** The 3D extension board: plugs, cables, a light switch, a spare socket and a toy car. */
export function createBoard(canvas, { calm, sound, levels, total, solved, projects, covers, onPick }) {
  const { renderer, scene, camera, root, sun, torch } = createStage(canvas),
    maker = createMaker(),
    glow = makeGlow()
  const { wall, rowBoard, panelBoard } = buildWall(root, maker)
  const { plugs, hits, hands, lume, dial, zone, cells, bars, grip, rocker } = createPlugs({ root, maker, glow, levels, projects })
  const setStats = createPops({ plugs, print: maker.print, covers, total, solved })
  /* Glow on the wall once it's dark */
  for (const id of ORDER) {
    const p = plugs[id]
    p.halo = new T.Mesh(
      new T.PlaneGeometry(p.w * 2.5, p.h * 2.5),
      new T.MeshBasicMaterial({ map: glow, color: GLOW[id], transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }),
    )
    root.add(p.halo)
  }
  const { cables, swing } = createCables({ root, plugs, maker })

  const ROW = {},
    GRID = {
      work: [-2.3, 4.25],
      social: [2.3, 4.25],
      time: [-2.3, 0.5],
      code: [2.3, 0.5],
      yap: [-2.3, -3.95],
      spare: [3.15, -3.95],
      power: [1.15, -3.95],
    }
  {
    const gap = 0.5,
      total = ORDER.reduce((s, id) => s + plugs[id].w, gap * (ORDER.length - 1))
    let x = -total / 2
    for (const id of ORDER) {
      ROW[id] = x + plugs[id].w / 2
      x += plugs[id].w + gap
    }
  }
  let vw = 1,
    vh = 1,
    tall = false,
    dock = 160,
    U = 0.02,
    centre = 0.6,
    view = 0,
    viewTo = 0,
    heroEnd = 200,
    night = false,
    dark = 0,
    since = 9,
    time = 0,
    hover = null,
    active = null
  const mouse = { x: 0, y: 0, px: 0, py: 0 },
    ray = new T.Raycaster(),
    v2 = new T.Vector2(),
    flat = new T.Plane(V(0, 0, 1), 0)
  function layout() {
    vw = innerWidth
    vh = innerHeight
    tall = vw / vh < 1
    dock = tall ? 92 : clamp(vh * 0.24, 104, 200)
    document.documentElement.style.setProperty('--dock', dock + 'px')
    renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1))
    renderer.setSize(vw, vh, false)
    camera.aspect = vw / vh
    const h = document.getElementById('hero')
    heroEnd = h.offsetTop + h.offsetHeight
    cables.forEach((c) => (c.pts = null))
  }
  const shoot = (x, y) => ray.setFromCamera(v2.set((x / vw) * 2 - 1, 1 - (y / vh) * 2), camera)
  const pick = (x, y) => {
    shoot(x, y)
    return ray.intersectObjects(hits)[0]?.object.plug || null
  }
  const spot = (x, y, z) => {
    shoot(x, y)
    flat.constant = -z
    return ray.ray.intersectPlane(flat, V(0, 0, 0))
  }

  function frame(dt) {
    time += dt
    since += dt
    view += (viewTo - view) * (calm ? 1 : soft(dt, 6))
    const e = clamp(view, 0, 1),
      room = vh - heroEnd
    const homeU = tall ? Math.max(10.2 / vw, 15.4 / room) : Math.max(28 / vw, 7.6 / room),
      dockU = Math.max(27.5 / vw, 4.3 / dock)
    U = Math.exp(mix(Math.log(homeU), Math.log(dockU), e))
    centre = mix((heroEnd + room * (tall ? 0.55 : 0.5)) / vh, 1 - dock / 2 / vh, e)
    camera.position.z = (U * vh) / 2 / Math.tan(Math.PI / 18)
    camera.near = camera.position.z * 0.3
    camera.far = camera.position.z * 2
    camera.setViewOffset(vw, vh, 0, (0.5 - centre) * vh, vw, vh)
    const k = calm ? 0 : 1 - e * 0.7
    root.rotation.x += (mouse.y * 0.04 * k - root.rotation.x) * soft(dt, 5)
    root.rotation.y += (mouse.x * 0.08 * k - root.rotation.y) * soft(dt, 5)
    panelBoard.visible = tall && e < 0.5
    rowBoard.visible = !panelBoard.visible
    // Lights. Going dark, the bulb stutters for a moment first.
    const goal = +night,
      stutter = !calm && since < 0.32 ? (Math.sin(since * 70) > 0 ? 0.35 : 0) : 0
    dark += (Math.abs(goal - stutter) - dark) * (calm ? 1 : soft(dt, 22))
    sun.intensity = 0.75 * (1 - dark)
    wall.material.opacity = 0.26 * (1 - dark)
    maker.surfaces.forEach((m) => (m.envMapIntensity = 0.74 * (1 - dark * 0.92)))
    const at = spot(mouse.px || vw * 0.7, mouse.py || vh * 0.5, 0)
    if (at) {
      torch.position.set(at.x, at.y, 15)
      torch.target.position.set(at.x, at.y, 0)
    }
    torch.intensity = dark * 0.5
    ORDER.forEach((id, i) => {
      const p = plugs[id],
        on = hover == id
      p.home.set(tall ? mix(GRID[id][0], ROW[id], e) : ROW[id], tall ? mix(GRID[id][1], 0, e) : 0, BOARD_Z + p.d / 2 + (p.pull ? 0.05 : 0))
      if (!p.held) p.aim.set(0, 0, active == id ? 0.55 : on && p.pull && !calm ? 0.25 : 0)
      const steps = 3,
        h = dt / steps
      for (let s = 0; s < steps; s++)
        for (const a of ['x', 'y', 'z']) {
          p.vel[a] += ((p.aim[a] - p.off[a]) * (p.held ? 260 : 150) - p.vel[a] * (p.held ? 28 : 15)) * h
          p.off[a] += p.vel[a] * h
        }
      const away = Math.hypot(p.off.x, p.off.y)
      if (p.pull) p.off.z = Math.max(p.off.z, away > 0.06 ? Math.min(0.9, away * 2) : -0.04)
      if (p.out && !p.held && away < 0.06 && p.off.z < 0.7) {
        p.out = false
        sound.plug()
      }
      p.press = Math.max(0, p.press - dt * 4)
      p.tx += ((on && !calm ? -(p.ly || 0) * 0.12 : 0) - p.tx) * soft(dt, 10)
      p.ty += ((on && !calm ? (p.lx || 0) * 0.12 : 0) - p.ty) * soft(dt, 10)
      p.g.position.copy(p.home).add(p.off)
      p.g.position.z -= Math.sin(p.press * Math.PI) * 0.18
      p.g.rotation.set(p.pull ? p.tx : 0, p.pull ? p.ty : 0, clamp(p.vel.x * 0.025, -0.3, 0.3))
      if (p.socket) p.socket.position.set(p.home.x, p.home.y, BOARD_Z + 0.01)
      p.power += ((p.out ? 0 : 1) - p.power) * soft(dt, 12)
      const wake = night ? clamp((since - 0.5 - i * 0.16) * 3, 0, 1) : 0
      p.glow += (wake * p.power - p.glow) * soft(dt, 14)
      for (const q of p.mats) {
        q.m.color.copy(q.dead).lerp(q.live, p.power)
        q.m.emissive.copy(q.lit)
        q.m.emissiveIntensity = p.glow * (id == 'time' ? 0.1 : 0.62)
      }
      p.halo.position.set(p.home.x + p.off.x, p.home.y + p.off.y, BOARD_Z + 0.03)
      p.halo.material.opacity = p.glow * dark * (id == 'time' ? 0.16 : id == 'power' ? 0.25 : 0.42) * (on ? 1.25 : 1)
      p.halo.visible = p.halo.material.opacity > 0.01
      const open = on && !p.out && !p.held && viewTo == 0
      p.seen = open ? (p.seen || 0) + dt : 0
      p.pops.forEach((q, n) => {
        let want = open && p.seen > n * 0.05
        if (id == 'yap') want = open && (n ? p.seen > 1.5 : p.seen <= 1.5)
        q.v += ((+want - q.k) * 170 - q.v * 17) * dt
        q.k += q.v * dt
        if (calm) q.k = +want
        const s = Math.max(0, q.k)
        q.m.visible = s > 0.03
        q.m.position.x = q.x * s
        q.m.position.y = q.rise * s
        q.m.rotation.z = q.tilt * s
      })
    })
    const g = plugs.time.glow
    dial.material.color.set('#fff').lerp(lume, g)
    zone.material.color.set('#ffb915').lerp(lume, g)
    for (const q of hands) {
      q.m.material.color.copy(q.day).lerp(lume, g)
      q.halo.material.opacity = g * 0.55
    }
    const d = new Date(),
      ist = d.getTime() / 1000 + 19800,
      sec = ist % 60,
      min = (ist / 60) % 60,
      hr = (ist / 3600) % 12
    if (plugs.time.power > 0.5) {
      hands[0].h.rotation.z = (-hr / 12) * TAU
      hands[1].h.rotation.z = (-min / 60) * TAU
      hands[2].h.rotation.z = (-(calm ? Math.floor(sec) : sec) / 60) * TAU
    }
    const loud = calm ? 0 : hover == 'yap' ? 1 : 0.35
    bars.forEach(
      (b, i) =>
        (b.scale.y =
          (0.25 + [0.25, 0.5, 0.7, 0.9, 1, 0.85, 0.65, 0.45, 0.25][i] * 0.6 * (1 + loud * 0.7 * Math.sin(time * (7 + (i % 3)) + i * 1.7))) *
          Math.max(0.2, plugs.yap.power)),
    )
    cells.forEach(
      (m, i) =>
        (m.position.z = m.base + (hover == 'code' && !calm ? Math.max(0, Math.sin(time * 5 - ((i % 8) + Math.floor(i / 8)) * 0.7)) * 0.1 : 0)),
    )
    grip.aerial.scale.y = panelBoard.visible ? 0.45 : 1
    grip.key.position.x = -1.42 + (hover == 'yap' || active == 'yap' ? 0.1 : 0)
    grip.knob.rotation.y += calm ? 0 : dt * (hover == 'yap' ? 2 : 0)
    drive(dt)
    rocker.rotation.x += ((night ? 0.2 : -0.2) - rocker.rotation.x) * soft(dt, 28)
    root.updateMatrixWorld()
    for (const c of cables) {
      c.mesh.visible = c.boot.visible = !tall
      if (!tall) swing(c, Math.min(dt, 0.03))
    }
    renderer.render(scene, camera)
  } /* The car: physics live in car.js, this only draws the result. */
  const toy = buildCar(root, maker, glow, hits),
    car = createCar()
  let show = 0,
    onPanel = null
  function drive(dt) {
    const panel = panelBoard.visible,
      top = panel ? 6.4 : 1.35,
      far = (panel ? 4.85 : 13.3) - 1.3,
      rest = (ROW.spare + ROW.power) / 2
    if (onPanel != panel) {
      onPanel = panel
      Object.assign(car, createCar(), { x: panel ? 3 : rest })
    }
    const was = car.x,
      event = stepCar(car, dt, { far, calm, spots: panel ? [-2, 2] : [ROW.social, rest], settle: !panel, depth: panel ? 16 : 11 })
    if (event) sound[event]()
    const rolling = car.mode == 'roll'
    if (rolling) toy.wheels.forEach((w) => (w.rotation.z -= (car.x - was) / 0.2))
    else toy.wheels.forEach((w) => (w.rotation.z -= dt * 20))
    const on = hover == 'car' && !car.held && rolling
    show += (+on - show) * soft(dt, 14)
    toy.g.position.set(car.x, top + car.y + (on && !calm ? Math.abs(Math.sin(time * 9)) * 0.04 : 0), car.z)
    toy.g.rotation.z = car.rot
    toy.g.visible = car.mode != 'away'
    toy.tag.visible = show > 0.05
    toy.tag.scale.setScalar(Math.max(0.01, show))
    toy.tag.position.x = clamp(car.x, -far + 0.9, far - 0.9) - car.x
    toy.beam.material.opacity = dark * 0.55
  }

  layout()
  for (let i = 0; i < 90; i++)
    cables.forEach((c) => {
      if (!i) frame(0.016)
      swing(c, 0.016)
    })
  let last = performance.now(),
    raf = 0,
    paused = false
  const loop = (t) => {
    const dt = clamp((t - last) / 1000, 0.001, 0.05)
    last = t
    if (!paused) frame(dt)
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
  const board = {
    plugs,
    car,
    mouse,
    pick,
    spot,
    get hover() {
      return hover
    },
    set hover(v) {
      hover = v
    },
    tap: (id) => {
      plugs[id].press = 1
    },
    setActive(id) {
      viewTo = +!!id
      active = id
      hover = null
    },
    setNight(v) {
      if (v != night) {
        night = v
        since = 0
      }
    },
    setPaused(v) {
      paused = v
    },
    setActivity(next, t, s) {
      ;[...next.slice(-32)].forEach((l, i) => cells[i].material.color.set(SHADE[l]))
      setStats(t, s)
    },
  }
  const detach = attachPointer(canvas, board, { sound, onPick })
  addEventListener('resize', layout)
  board.dispose = () => {
    cancelAnimationFrame(raf)
    detach()
    removeEventListener('resize', layout)
    renderer.dispose()
  }
  return board
}
