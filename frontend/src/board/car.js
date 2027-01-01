// The toy car's motion, kept free of three.js so it can be tested in plain node.
// x runs along the board, y is the height above its top edge, z is towards the viewer.

/** Speed at the end of the board, in units per second, that turns a bump into a jump. */
export const LAUNCH = 9
const TURN = Math.PI * 2
const FLIGHT = 1.05 // seconds from off screen back to the board

export const createCar = () => ({ x: 0, y: 0, z: 0, rot: 0, v: 0, vy: 0, mode: 'roll', t: 0, side: 1, held: false, aim: 0, last: null })

// Only when it is heading outwards: a car flicked back from the very end must not jump.
const leaves = (c, far, calm) => !calm && Math.abs(c.x) >= far && Math.abs(c.v) >= LAUNCH && c.v * c.x > 0

function launch(c) {
  const speed = Math.abs(c.v)
  Object.assign(c, { mode: 'air', held: false, side: Math.sign(c.x), vy: 5 + Math.min(speed, 16) * 0.3, v: Math.sign(c.v) * Math.min(speed, 14) })
  return 'jump'
}

/**
 * Advance the car by dt. Returns 'bump', 'jump', 'land' or null.
 * far: how far it can roll either way. spots: [left, right] resting places. settle: whether a slow
 * car should roll to a resting place, because the plugs would hide it. depth: how far it falls before it's gone.
 */
export function stepCar(c, dt, { far, spots, settle, depth, calm }) {
  if (c.mode === 'air') {
    c.x += c.v * dt
    c.vy -= 24 * dt
    c.y += c.vy * dt
    c.rot -= c.side * Math.abs(c.v) * 0.5 * dt
    c.z = Math.min(1.6, c.z + 4 * dt)
    if (c.y < -depth) Object.assign(c, { mode: 'away', t: 0, side: -c.side })
    return null
  }
  if (c.mode === 'away') {
    c.t += dt
    if (c.t > 0.35) Object.assign(c, { mode: 'back', t: 0, x: c.side * (far + 5) })
    return null
  }
  if (c.mode === 'back') {
    // Flies in from the other side on an arc, with one full flip, and lands wheels down.
    c.t += dt
    const k = Math.min(1, c.t / FLIGHT)
    const to = spots[c.side < 0 ? 0 : 1]
    c.x = c.side * (far + 5) * (1 - k) + to * k
    c.y = 1 - k + 9 * k * (1 - k)
    c.z = 1.6 * (1 - k)
    c.rot = -c.side * TURN * (1 - k)
    if (k < 1) return null
    Object.assign(c, { mode: 'roll', y: 0, z: 0, rot: 0, v: -c.side * 1.5 })
    return 'land'
  }

  if (!c.held) c.last = null
  if (c.held) {
    c.x += (c.aim - c.x) * (1 - Math.exp(-dt * 22))
    // Speed comes from the hand, not the car: past the end the car is pinned while the hand keeps going.
    c.v += ((c.aim - (c.last ?? c.aim)) / dt - c.v) * (1 - Math.exp(-dt * 14))
    c.last = c.aim
    // Flung off the end while still held: let go of it. Eased gently to the end: it just stops there.
    if (leaves(c, far, calm)) return launch(c)
    c.x = Math.max(-far, Math.min(far, c.x))
    return null
  }
  c.x += c.v * dt
  c.v *= Math.exp(-dt * 1.1)
  if (Math.abs(c.v) < 0.05) c.v = 0
  if (settle && Math.abs(c.v) < 1) {
    const to = Math.abs(c.x - spots[0]) < Math.abs(c.x - spots[1]) ? spots[0] : spots[1]
    c.x += Math.max(-2.5, Math.min(2.5, (to - c.x) * 3)) * dt
  }
  if (Math.abs(c.x) < far) return null
  const speed = Math.abs(c.v)
  if (leaves(c, far, calm)) return launch(c)
  c.x = Math.sign(c.x) * far
  if (c.v * c.x > 0) c.v *= -0.38
  return speed > 1 ? 'bump' : null
}
