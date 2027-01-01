import { useEffect, useRef, useState } from 'react'
import content from './content/content.json'
import { useCode } from './live'
import { sound } from './sound'
import { calm, isDark, navigate, openLink, toggleTheme } from './ui'

const ROUTES = { work: '/projects', social: '/social', time: '/time', code: '/code', yap: '/yap' }
const COVERS = ['clawdford', 'yap', 'thahaka'].map((slug) => content.projects.find((p) => p.slug === slug).cover)
const IDEA = `mailto:${content.contact.email}?subject=${encodeURIComponent(content.contact.ideaSubject)}`

function pick(id) {
  if (id === 'power') {
    sound.flip()
    toggleTheme()
    return
  }
  sound.press()
  if (id === 'car') openLink(content.carGame)
  else if (id === 'spare') openLink(IDEA)
  else navigate(location.pathname.startsWith(ROUTES[id]) ? '/' : ROUTES[id])
}

// The labels are painted onto the plugs, so wait for the font, but not forever.
const fonts = () =>
  Promise.race([
    Promise.all(['500', '600', '700'].map((w) => document.fonts.load(`${w} 40px "Anek Latin"`))),
    new Promise((done) => setTimeout(done, 2500)),
  ]).catch(() => {})

/** The 3D extension board. It stays mounted across pages and docks at the bottom when one is open. */
export default function PlugBoard({ path, paused }) {
  const canvas = useRef(null)
  const [board, setBoard] = useState(null)
  const [failed, setFailed] = useState(false)
  const { github, leetcode } = useCode()

  useEffect(() => {
    let on = true
    let made = null
    Promise.all([import('./board/index.js'), fonts()])
      .then(([{ createBoard }]) => {
        if (!on) return
        const { levels, total } = content.code.github
        made = createBoard(canvas.current, { calm, sound, levels, total, solved: content.code.leetcode.total, projects: content.projects.filter((p) => p.featured).length, covers: COVERS, onPick: pick })
        setBoard(made)
      })
      .catch((e) => {
        console.error(e)
        if (on) setFailed(true) // no WebGL: the plain links take over
      })
    return () => {
      on = false
      made?.dispose()
    }
  }, [])

  const active = path === '/' ? null : (Object.keys(ROUTES).find((id) => path.startsWith(ROUTES[id])) ?? 'page')
  useEffect(() => board?.setActive(active), [board, active])
  useEffect(() => board?.setPaused(paused), [board, paused])
  useEffect(() => board?.setActivity(github.levels, github.total, leetcode.total), [board, github.levels, github.total, leetcode.total])
  useEffect(() => {
    if (!board) return
    const on = () => board.setNight(isDark())
    on()
    addEventListener('themechange', on)
    return () => removeEventListener('themechange', on)
  }, [board])

  return (
    <>
      <div className="torch" />
      <canvas ref={canvas} className={`board ${board ? 'on' : ''}`} aria-hidden="true" />
      <BoardLinks show={failed} />
    </>
  )
}

/** Everything the board can do, as ordinary links: for keyboards, screen readers and browsers without WebGL. */
const BoardLinks = ({ show }) => (
  <nav aria-label="Main" className={`board-links ${show ? 'show' : ''}`}>
    {['Work', 'Social', 'Time', 'Code', 'Yap'].map((label) => (
      <a key={label} href={ROUTES[label.toLowerCase()]} onClick={(e) => (e.preventDefault(), navigate(ROUTES[label.toLowerCase()]))}>{label}</a>
    ))}
    <button onClick={() => pick('power')}>Lights</button>
    <a href={IDEA}>Your idea</a>
    <a href={content.carGame} target="_blank" rel="noreferrer">Car game</a>
  </nav>
)
