import { HttpError, cached, json, leetcodeStats, route } from '../../server/lib.js'

const USER = 'dewashishcodes'
const QUERY = `query($u: String!) { matchedUser(username: $u) { submitStatsGlobal { acSubmissionNum { difficulty count } } userCalendar { totalActiveDays } } }`

// LeetCode has no official API; if this public endpoint ever changes, the page keeps its saved numbers.
export const onRequestGet = route(async ({ env }) =>
  json(await cached(env.DB, 'leetcode', async () => {
    let r
    try {
      r = await fetch('https://leetcode.com/graphql', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'User-Agent': 'Mozilla/5.0 (portfolio)' },
        body: JSON.stringify({ query: QUERY, variables: { u: USER } }),
      })
    } catch {
      throw new HttpError(502, 'LeetCode unreachable')
    }
    const stats = r.ok ? leetcodeStats(await r.json().catch(() => null)) : null
    if (!stats) throw new HttpError(502, `LeetCode error ${r.status}`)
    return stats
  })),
)
