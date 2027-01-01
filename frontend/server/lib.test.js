// node server/lib.test.js
import assert from 'node:assert/strict'
import { leetcodeStats, streaks } from './lib.js'

const d = (date, count) => ({ date, count })
const days = [d('2026-11-01', 1), d('2026-11-02', 0), d('2026-11-03', 2), d('2026-11-04', 3), d('2026-11-05', 0)]
assert.deepEqual(streaks(days, '2026-11-04'), [2, 2])
// Today still empty: the streak ending yesterday still counts.
assert.deepEqual(streaks([...days.slice(0, 4), d('2026-11-05', 0)], '2026-11-05'), [2, 2])
assert.deepEqual(streaks([d('2026-11-04', 0), d('2026-11-05', 0)], '2026-11-05'), [0, 0])
assert.deepEqual(streaks([], '2026-11-05'), [0, 0])

const count = (difficulty, n) => ({ difficulty, count: n })
const reply = { data: { matchedUser: { submitStatsGlobal: { acSubmissionNum: [count('All', 6), count('Easy', 3), count('Medium', 2), count('Hard', 1)] }, userCalendar: { totalActiveDays: 9 } } } }
assert.deepEqual(leetcodeStats(reply), { total: 6, easy: 3, medium: 2, hard: 1, activeDays: 9 })
assert.equal(leetcodeStats({ data: { matchedUser: null } }), null)
assert.equal(leetcodeStats(null), null)
console.log('ok')
