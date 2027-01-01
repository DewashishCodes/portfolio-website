const TAP = 7 // pixels a press may wander and still count as a tap

/** Hover, tap, drag a plug out of its socket, or push the car along. Returns a detach function. */
export function attachPointer(canvas, board, { sound, onPick }) {
  const { plugs, car, mouse, pick, spot } = board
  let held = null,
    start = null,
    moved = 0

  const track = (e) => {
    mouse.px = e.clientX
    mouse.py = e.clientY
    document.documentElement.style.setProperty('--tx', e.clientX + 'px')
    document.documentElement.style.setProperty('--ty', e.clientY + 'px')
    if (e.pointerType !== 'mouse') return
    mouse.x = (e.clientX / innerWidth) * 2 - 1
    mouse.y = (e.clientY / innerHeight) * 2 - 1
  }

  const hover = (e) => {
    if (e.pointerType !== 'mouse') return
    const id = pick(e.clientX, e.clientY)
    board.hover = id
    canvas.classList.toggle('hit', !!id)
    if (!id || id === 'car') return
    const p = plugs[id],
      q = spot(e.clientX, e.clientY, p.home.z)
    p.lx = ((q.x - p.home.x) / p.w) * 2
    p.ly = ((q.y - p.home.y) / p.h) * 2
  }

  const down = (e) => {
    if (e.button || held) return
    held = pick(e.clientX, e.clientY)
    if (!held) return
    canvas.setPointerCapture(e.pointerId)
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, at: spot(e.clientX, e.clientY, 2), zero: spot(e.clientX, e.clientY, 0).x, car: car.x }
    moved = 0
  }

  const move = (e) => {
    if (!held) return hover(e)
    if (e.pointerId !== start.id) return
    moved = Math.max(moved, Math.hypot(e.clientX - start.x, e.clientY - start.y))
    if (moved < TAP) return
    if (held === 'car') {
      if (car.mode !== 'roll') return up(e) // it has left the board
      car.held = true
      car.aim = start.car + spot(e.clientX, e.clientY, 0).x - start.zero
      canvas.classList.add('drag')
      return
    }
    const p = plugs[held]
    if (!p.pull) return
    if (!p.held) {
      p.held = p.out = true
      canvas.classList.add('drag')
      sound.pull()
    }
    const q = spot(e.clientX, e.clientY, 2)
    p.aim.set(Math.max(-6, Math.min(6, q.x - start.at.x)), Math.max(-4, Math.min(5, q.y - start.at.y)), 1.2)
  }

  const up = (e) => {
    if (!held || e.pointerId !== start.id) return
    const id = held
    held = null
    canvas.classList.remove('drag')
    if (id === 'car') car.held = false
    else plugs[id].held = false
    if (e.pointerType !== 'mouse') board.hover = null
    if (e.type !== 'pointerup' || moved >= TAP) return
    if (id !== 'car') board.tap(id)
    onPick(id)
  }
  const leave = () => {
    if (!held) board.hover = null
  }

  const on = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up, pointerleave: leave }
  addEventListener('pointermove', track)
  for (const k in on) canvas.addEventListener(k, on[k])
  return () => {
    removeEventListener('pointermove', track)
    for (const k in on) canvas.removeEventListener(k, on[k])
  }
}
