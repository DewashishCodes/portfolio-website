import dolphin from './diagrams/dolphin.svg?raw'
import janus from './diagrams/janus.svg?raw'
import { calm } from './ui'

// Inlined rather than <img>, so the labels use the site's font.
const DIAGRAMS = { dolphin, janus }

/** A project's picture: its demo clip if asked for and available, else a screenshot or a diagram. */
export default function Cover({ p, motion = false }) {
  if (motion && p.clip) return <video className="cover" src={p.clip} autoPlay={!calm} controls={calm} muted loop playsInline aria-label={`${p.title} demo`} />
  if (p.cover) return <img className="cover" src={p.cover} alt={`${p.title} screenshot`} />
  return <div className="diagram" dangerouslySetInnerHTML={{ __html: DIAGRAMS[p.slug] }} />
}
