import { useEffect, useState } from 'react'
import { toActivity } from './activity'
import content from './content/content.json'

// One request per URL per page load, shared across remounts.
const cache = {}
const getJSON = (url) => (cache[url] ??= fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null))

// null until loaded or when the backend is down; callers fall back to content.json.
function useLive(url) {
  const [data, setData] = useState(null)
  useEffect(() => { let on = true; getJSON(url).then((d) => on && setData(d)); return () => { on = false } }, [url])
  return data
}

/** GitHub and LeetCode numbers: saved ones first, live ones once they arrive. */
export function useCode() {
  const live = useLive('/api/github/contributions')
  const leetcode = useLive('/api/leetcode')
  const activity = live && toActivity(live.weeks)
  const { total, publicRepos, totalStars } = live ?? {}
  return {
    github: activity ? { ...content.code.github, total, publicRepos, totalStars, ...activity } : content.code.github,
    leetcode: { ...content.code.leetcode, ...leetcode },
  }
}

// One count per browser: the first visit POSTs, later ones only read.
// A shared promise so StrictMode's double effect can't count twice.
let visits
const getVisits = () => {
  if (visits) return visits
  let counted = false
  try { counted = localStorage.counted === '1' } catch {}
  return (visits = fetch(counted ? '/api/visits' : '/api/visit', { method: counted ? 'GET' : 'POST' })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (d && !counted) try { localStorage.counted = '1' } catch {}
      return d?.visits ?? null
    })
    .catch(() => null))
}
export function useVisits() {
  const [n, setN] = useState(null)
  useEffect(() => { getVisits().then(setN) }, [])
  return n
}
