import { useState } from 'react'
import { useCode } from '../live'
import { Ext, Icon } from '../ui'

const WORDS = ['nothing', 'a little', 'a good day', 'a busy day', 'flat out']
const name = (ms) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' })

export default function Code() {
  const { github, leetcode } = useCode()
  const [hover, setHover] = useState(-1)
  // Whole weeks only, ending this week: a year on wide screens, half of one on phones.
  const weeks = innerWidth < 700 ? 26 : 53
  const days = github.levels.length
  const from = Math.max(0, days - (((days - 1) % 7) + 1) - (weeks - 1) * 7)
  const shown = [...github.levels.slice(from)]
  const bars = [['Easy', leetcode.easy, '#5ad1b0'], ['Medium', leetcode.medium, '#ffb915'], ['Hard', leetcode.hard, '#ff6a4d']]
  const most = Math.max(...bars.map((b) => b[1]))

  return (
    <div className="code">
      <section className="screen">
        <header>
          <h1>{hover < 0 ? `${github.total.toLocaleString('en-IN')} contributions in the last year` : `${name(Date.parse(github.start) + (from + hover) * 864e5)}: ${WORDS[shown[hover]]}`}</h1>
          <Ext href={github.url}><Icon name="github" size={22} />{github.username}</Ext>
        </header>
        <div className="cal" aria-hidden="true" onPointerMove={(e) => setHover([...e.currentTarget.children].indexOf(e.target))} onPointerLeave={() => setHover(-1)}>
          {shown.map((l, i) => <i key={i} className={`l${l}`} />)}
        </div>
        <p className="facts"><span>{github.publicRepos} public repos</span><span>{github.totalStars} stars</span></p>
      </section>
      <section className="screen">
        <header>
          <h2>{leetcode.total} solved on LeetCode</h2>
          <Ext href={leetcode.url}><Icon name="leetcode" size={22} />{leetcode.username}</Ext>
        </header>
        <dl className="lc">
          {bars.map(([label, n, color]) => (
            <div key={label}>
              <dt>{label}</dt>
              <i style={{ width: `${(n / most) * 100}%`, background: color }} />
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
        <p className="facts"><span>{leetcode.activeDays} active days</span></p>
      </section>
    </div>
  )
}
