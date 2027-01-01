import { useEffect, useRef } from 'react'
import content from '../content/content.json'
import Cover from '../Cover'
import { Ext, Icon, Link } from '../ui'

const { projects } = content

/** "View on" with the platform's logo, for demo videos and posts. */
const ViewOn = ({ href, name, label }) => (
  <Ext href={href} aria-label={`View the demo on ${label}`} className={`view-${name}`}>
    View on <Icon name={name} size={name === 'youtube' ? 26 : 18} />
  </Ext>
)

/** One project, full screen. */
export default function Project({ p }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  const page = useRef(null)
  useEffect(() => page.current.focus({ preventScroll: true }), [])
  return (
    <main className="detail" ref={page} tabIndex={-1}>
      <div className="bar">
        <Link to="/projects">All projects</Link>
        <Link to={`/projects/${next.slug}`}>Next: {next.title}</Link>
      </div>
      <div className="top">
        <div>
          <h1>{p.title}</h1>
          <p className="pitch">{p.pitch}</p>
          <div className="go">
            {p.site && <Ext href={p.site.url} className="main">{p.site.label}</Ext>}
            {p.youtube && <ViewOn href={p.youtube} name="youtube" label="YouTube" />}
            {p.x && <ViewOn href={p.x} name="x" label="X" />}
            {p.github && <Ext href={p.github}><Icon name="github" /> Code</Ext>}
          </div>
        </div>
        <Cover p={p} motion />
      </div>
      <dl className="proof">
        {p.proof.map((x) => (
          <div key={x.label}>
            <dt>{x.label}</dt>
            <dd>{x.value}</dd>
          </div>
        ))}
      </dl>
      <div className="story">
        <section><h2>The problem</h2><p>{p.problem}</p></section>
        <section><h2>What I built</h2><p>{p.built}</p></section>
      </div>
      <section className="how">
        <h2>How it works</h2>
        <ol>{p.how.map((s) => <li key={s.title}><b>{s.title}</b>{s.text}</li>)}</ol>
      </section>
      <p className="stack">Built with {p.stack}</p>
      <p className="note">{p.note}</p>
    </main>
  )
}
