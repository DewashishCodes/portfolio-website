/** Live GitHub data as { start, levels }: one 0-4 level per day from quartiles of active days, like GitHub's own graph. */
export function toActivity(weeks) {
  const days = weeks.flat()
  // The calendar fills columns from Sunday down, so drop a partial first week.
  const first = days.findIndex((d) => new Date(d.date + 'T00:00:00Z').getUTCDay() === 0)
  const shown = first < 0 ? [] : days.slice(first)
  if (!shown.length) return null
  const active = shown.map((d) => d.count).filter(Boolean).sort((a, b) => a - b)
  const cuts = [0.25, 0.5, 0.75].map((f) => active[Math.floor(f * (active.length - 1))] ?? 0)
  return { start: shown[0].date, levels: shown.map((d) => (d.count ? 1 + cuts.filter((c) => d.count > c).length : 0)).join('') }
}
