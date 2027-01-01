import { useEffect, useState } from 'react'
import { ICONS } from './icons'

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

// ---- Router: a handful of pages don't justify react-router. ----
export function usePath() {
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    const on = () => setPath(location.pathname)
    addEventListener('popstate', on)
    return () => removeEventListener('popstate', on)
  }, [])
  return path.replace(/\/$/, '') || '/'
}

export function navigate(to) {
  if (to === location.pathname) return
  history.pushState(null, '', to)
  dispatchEvent(new PopStateEvent('popstate'))
}

export function Link({ to, onClick, ...props }) {
  const go = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
    e.preventDefault()
    onClick?.(e)
    navigate(to)
  }
  return <a href={to} onClick={go} {...props} />
}

/** Link to another site, in a new tab. */
export const Ext = (props) => <a target="_blank" rel="noreferrer" {...props} />

/** Open a link the way a click on one would: a new tab for sites, the mail app for mailto. */
export function openLink(href) {
  const a = Object.assign(document.createElement('a'), { href, rel: 'noreferrer', target: href.startsWith('mailto:') ? '' : '_blank' })
  a.click()
}

// ---- Theme ----
export const isDark = () => document.documentElement.classList.contains('dark')

/** Flip light/dark, remember it, and tell the board (it may not be the caller). */
export function toggleTheme() {
  const d = document.documentElement.classList.toggle('dark')
  try { localStorage.theme = d ? 'dark' : 'light' } catch {}
  dispatchEvent(new Event('themechange'))
}

// ---- Atoms ----
export const Icon = ({ name, size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
)

export const IndiaFlag = () => (
  <svg width="27" height="18" viewBox="0 0 27 18" aria-hidden="true">
    <path fill="#f93" d="M0 0h27v6H0z" />
    <path fill="#fff" d="M0 6h27v6H0z" />
    <path fill="#138808" d="M0 12h27v6H0z" />
    <g fill="none" stroke="#000080">
      <circle cx="13.5" cy="9" r="2.3" strokeWidth=".5" />
      {/* The chakra's 24 spokes, drawn as one dashed ring. */}
      <circle cx="13.5" cy="9" r="1.1" strokeWidth="2.2" strokeDasharray=".09 .198" />
    </g>
  </svg>
)

export const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </svg>
)

/** Project icon: the real logo when we have one, else a monogram. */
export const AppIcon = ({ p, size = 20 }) => {
  const box = { width: size, height: size, borderRadius: size * 0.26 }
  return p.icon ? (
    <img src={p.icon} alt="" style={box} className="shrink-0 object-contain" />
  ) : (
    <span aria-hidden="true" className="inline-grid shrink-0 place-items-center font-semibold text-white" style={{ ...box, background: p.color, fontSize: size * 0.55, lineHeight: 1 }}>
      {p.title[0]}
    </span>
  )
}
