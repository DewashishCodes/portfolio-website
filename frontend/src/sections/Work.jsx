import { useState } from 'react'
import content from '../content/content.json'
import Cover from '../Cover'
import { Ext, Link } from '../ui'

const featured = content.projects.filter((p) => p.featured)
const rest = content.projects.filter((p) => !p.featured)

export default function Work() {
  const [shown, setShown] = useState(featured[0])
  return (
    <div className="two">
      <div>
        <ul className="list">
          {featured.map((p) => (
            <li key={p.slug}>
              <Link
                to={`/projects/${p.slug}`}
                data-on={p === shown || undefined}
                onPointerMove={(e) => e.pointerType === 'mouse' && setShown(p)}
                onFocus={() => setShown(p)}
              >
                <b>{p.title}</b>
                <span>{p.kind}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="more">
          Also: {rest.map((p) => <Link key={p.slug} to={`/projects/${p.slug}`}>{p.title}</Link>)}
          {content.more.map((p) => <Ext key={p.url} href={p.url}>{p.title}</Ext>)}
        </p>
      </div>
      <Link to={`/projects/${shown.slug}`} className="shot">
        <Cover p={shown} />
        <p>{shown.pitch} <u>See the full story</u></p>
      </Link>
    </div>
  )
}
