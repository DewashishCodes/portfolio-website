// node src/activity.test.js
import assert from 'node:assert/strict'
import { toActivity } from './activity.js'

const d = (date, count) => ({ date, count })
// 2026-11-01 is a Sunday; the Saturday before it is dropped.
const weeks = [[d('2026-10-31', 9)], [d('2026-11-01', 0), d('2026-11-02', 1), d('2026-11-03', 2), d('2026-11-04', 3), d('2026-11-05', 8)]]
const a = toActivity(weeks)
assert.equal(a.start, '2026-11-01')
assert.equal(a.levels, '01234')
assert.equal(toActivity([]), null)
assert.equal(toActivity([[d('2026-11-01', 0)]]).levels, '0')
console.log('ok')
