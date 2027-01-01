// node src/board/car.test.js
import assert from 'node:assert/strict'
import { LAUNCH, createCar, stepCar } from './car.js'

const world = { far: 12, spots: [-6, 10], settle: true, depth: 11, calm: false }
function run(start, w = world, seconds = 12) {
  const c = Object.assign(createCar(), start)
  const events = []
  for (let t = 0; t < seconds; t += 1 / 60) {
    const e = stepCar(c, 1 / 60, w)
    if (e) events.push(e)
    assert.ok(Object.values(c).every((v) => typeof v !== 'number' || Number.isFinite(v)))
  }
  return { c, events }
}

// A gentle push stays on the board and ends at a resting place.
let r = run({ x: 9, v: 3 })
assert.ok(!r.events.includes('jump'))
assert.ok(Math.abs(r.c.x - 10) < 0.05)

// A hard flick off the right jumps, returns from the left and lands upright at the left spot.
r = run({ x: 8, v: 25 })
assert.deepEqual(r.events, ['jump', 'land'])
assert.ok(Math.abs(r.c.x + 6) < 0.05)
assert.deepEqual([r.c.mode, r.c.y, r.c.z, r.c.rot], ['roll', 0, 0, 0])

// And the mirror image.
r = run({ x: -8, v: -25 })
assert.deepEqual(r.events, ['jump', 'land'])
assert.ok(Math.abs(r.c.x - 10) < 0.05)

// Reduced motion: the same flick only bumps.
assert.ok(!run({ x: 8, v: 25 }, { ...world, calm: true }).events.includes('jump'))

// Flicked inwards from the very end: no jump off the end it is leaving.
const c = Object.assign(createCar(), { x: 12.2, v: -LAUNCH * 2 })
assert.notEqual(stepCar(c, 1 / 60, world), 'jump')

// Flung past the end while still held: it jumps and is let go. Eased there slowly: it waits at the end.
const drag = (speed) => {
  const car = Object.assign(createCar(), { x: 10, aim: 10, held: true })
  for (let i = 0; i < 60; i++) {
    car.aim = Math.min(16, car.aim + speed / 60)
    if (stepCar(car, 1 / 60, world) === 'jump') return car
  }
  return car
}
assert.deepEqual([drag(20).mode, drag(20).held], ['air', false])
assert.deepEqual([drag(3).mode, drag(3).x], ['roll', 12])
console.log('ok')
