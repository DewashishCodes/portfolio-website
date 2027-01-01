import { useEffect, useState } from 'react'
import content from '../content/content.json'
import { sound } from '../sound'
import { Ext, calm } from '../ui'

const { samples, url } = content.yap

export default function Yap() {
  const [i, setI] = useState(0)
  const { said, typed } = samples[i]
  const [n, setN] = useState(0)
  useEffect(() => {
    if (calm) return setN(typed.length)
    setN(0)
    const t = setInterval(() => setN((x) => (x < typed.length ? x + 1 : x)), 26)
    return () => clearInterval(t)
  }, [typed])

  return (
    <div className="two">
      <div>
        <h1 className="tag">You say</h1>
        <p className="say">“{said}”</p>
        <div className="chips">
          {samples.map((s, k) => <button key={s.label} aria-pressed={k === i} onClick={() => (sound.press(), setI(k))}>{s.label}</button>)}
        </div>
      </div>
      <div>
        <h2 className="tag">Yap types</h2>
        <p className="say typed"><span className="sr-only">{typed}</span><span aria-hidden="true">{typed.slice(0, n)}</span></p>
        <Ext href={url} className="demo">Try the live demo</Ext>
      </div>
    </div>
  )
}
