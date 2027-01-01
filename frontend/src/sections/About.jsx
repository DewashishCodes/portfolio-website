import content from '../content/content.json'
import { useVisits } from '../live'

const { bio, timeline } = content.about

export default function About() {
  const visits = useVisits()
  return (
    <div className="two">
      <div className="me">
        <img src="/mascot/casual/chibi-wave.webp" alt="Cartoon of Dewashish waving" />
        <div className="bio">{bio.map((p) => <p key={p}>{p}</p>)}</div>
      </div>
      <div>
        <dl className="cv">{timeline.map((t) => <div key={t.what}><dt>{t.when}</dt><dd>{t.what}</dd></div>)}</dl>
        {visits > 1 && <p className="visits">{visits.toLocaleString('en-IN')} people have visited this site</p>}
      </div>
    </div>
  )
}
