import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const DAY = 864e5
const parts = () => {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  return Object.fromEntries(f.formatToParts(new Date()).map((p) => [p.type, p.value]))
}
const name = (ms) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })

/** The time in Pune, and the year as one dot per day. */
export default function Time() {
  const [now, setNow] = useState(parts)
  const [hover, setHover] = useState(-1)
  const [columns, setColumns] = useState(30)
  const dots = useRef(null)
  useEffect(() => {
    const t = setInterval(() => setNow(parts()), 1000)
    return () => clearInterval(t)
  }, [])

  const year = +now.year
  const start = Date.UTC(year, 0, 1)
  const total = (Date.UTC(year + 1, 0, 1) - start) / DAY
  const today = (Date.UTC(year, now.month - 1, +now.day) - start) / DAY
  const rest = total - 1 - today

  // Fewest columns, so the biggest dots, that still fit the whole year in view.
  useLayoutEffect(() => {
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = dots.current
      let c = 12
      while ((w / c) * Math.ceil(total / c) > h && c < 80) c++
      setColumns(c)
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(dots.current)
    return () => watch.disconnect()
  }, [total])

  const label = hover < 0 ? `${rest} ${rest === 1 ? 'day' : 'days'} left in ${year}` : hover === today ? 'Today' : name(start + hover * DAY)
  return (
    <div className="fill">
      <h1 className="head">
        <span>{now.hour}:{now.minute} in Pune</span>
        <span>{label}</span>
      </h1>
      <div
        ref={dots}
        className="dots"
        aria-hidden="true"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        onPointerMove={(e) => setHover([...e.currentTarget.children].indexOf(e.target))}
        onPointerLeave={() => setHover(-1)}
      >
        {Array.from({ length: total }, (_, i) => <i key={i} className={i < today ? 'gone' : i === today ? 'now' : undefined} />)}
      </div>
    </div>
  )
}
