import { useEffect } from 'react'
import { armAmbientFromPref } from './ambient'
import PlugBoard from './PlugBoard'
import CommandMenu from './CommandMenu'
import content from './content/content.json'
import { useVisits } from './live'
import About from './sections/About'
import Code from './sections/Code'
import NotFound from './sections/NotFound'
import Project from './sections/Project'
import Resume from './sections/Resume'
import Social from './sections/Social'
import Time from './sections/Time'
import Work from './sections/Work'
import Yap from './sections/Yap'
import { IndiaFlag, Link, navigate, usePath } from './ui'

const { profile, projects, hero, seo } = content
const PAGES = {
  '/projects': [Work, 'Work'],
  '/social': [Social, 'Social'],
  '/time': [Time, 'Time'],
  '/code': [Code, 'Code'],
  '/yap': [Yap, 'Yap'],
  '/about': [About, 'About'],
  '/resume': [Resume, 'Resume'],
}

export default function App() {
  const path = usePath()
  const slug = path.match(/^\/projects\/([\w-]+)$/)?.[1]
  const project = projects.find((p) => p.slug === slug)
  const home = path === '/'
  const [Page, title] = project ? [null, project.title] : (PAGES[path] ?? [NotFound, 'Not found'])

  useVisits()
  useEffect(armAmbientFromPref, [])
  useEffect(() => { document.title = home ? seo.title : `${title} · ${profile.name}` }, [home, title])
  useEffect(() => {
    // Escape steps back out: project, then the list, then the board.
    const onKey = (e) => { if (e.key === 'Escape' && !e.defaultPrevented) navigate(project ? '/projects' : '/') }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [project])

  return (
    <div className={home ? undefined : 'in'}>
      <div inert={project ? '' : undefined}>
        <PlugBoard path={path} paused={!!project} />
        {/* Always mounted: the board measures it to know how much room it has. */}
        <header id="hero" inert={home ? undefined : ''}>
          <h1>I’m <Link to="/about">{profile.name.split(' ')[0]}</Link>.<br />{hero.line}</h1>
          <p><IndiaFlag />{hero.from}</p>
        </header>
        <a className="pill" href={profile.resumeUrl} target="_blank" rel="noreferrer">Resume</a>
        {!home && !project && (
          <>
            <Link to="/" className="back">Back</Link>
            <main key={path} className="page"><Page /></main>
          </>
        )}
      </div>
      {project && <Project key={slug} p={project} />}
      <CommandMenu />
    </div>
  )
}
