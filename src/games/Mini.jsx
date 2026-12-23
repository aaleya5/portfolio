import { useRef, useState } from 'react'
import { MINI } from '../lib/puzzles.js'

const at = (r, c) => MINI.rows[r]?.[c] ?? '#'
const cells = (r, c, down) => {
  const out = []
  while (at(r, c) !== '#') {
    out.push(r * 5 + c)
    down ? r++ : c++
  }
  return out
}
const start = [...MINI.across, ...MINI.down].map(([r, c]) => r * 5 + c)
const NUM = Object.fromEntries([...new Set(start)].sort((a, b) => a - b).map((k, i) => [k, i + 1]))
const words = (list, down) => list.map(([r, c, clue]) => ({ clue, down, n: NUM[r * 5 + c], cells: cells(r, c, down) }))
const ACROSS = words(MINI.across, false)
const DOWN = words(MINI.down, true)
const total = MINI.rows.join('').replace(/#/g, '').length

export default function Mini() {
  const [g, setG] = useState({})
  const [now, setNow] = useState({ i: 1, down: false })
  const [checked, setChecked] = useState(false)
  const refs = useRef({})
  const find = (i, down) => (down ? DOWN : ACROSS).find((w) => w.cells.includes(i))
  const word = find(now.i, now.down)
  const go = (i, down = now.down) => {
    setNow({ i, down })
    refs.current[i]?.focus()
  }
  const step = (d) => {
    const k = word.cells[word.cells.indexOf(now.i) + d]
    if (k !== undefined) go(k)
  }
  const set = (v) => {
    setG({ ...g, [now.i]: v })
    setChecked(false)
  }
  const key = (e) => {
    const mv = { ArrowLeft: [-1, false], ArrowRight: [1, false], ArrowUp: [-5, true], ArrowDown: [5, true] }[e.key]
    if (mv) {
      e.preventDefault()
      if (mv[1] !== now.down) return setNow({ ...now, down: mv[1] })
      return step(Math.sign(mv[0]))
    }
    if (e.key === 'Backspace') {
      e.preventDefault()
      g[now.i] ? set('') : step(-1)
    }
  }
  const right = Object.entries(g).filter(([i, v]) => v && v === at((i / 5) | 0, i % 5)).length
  const done = right === total
  return (
    <div className="split">
      <div className="mini" role="group" aria-label="Crossword grid" onKeyDown={key}>
        {MINI.rows.flatMap((row, r) => [...row].map((ch, c) => {
          const i = r * 5 + c
          if (ch === '#') return <span key={i} />
          return (
            <label key={i} className={[now.i === i ? 'at' : word.cells.includes(i) ? 'peer' : '', checked && g[i] && g[i] !== ch ? 'bad' : ''].join(' ')}>
              {NUM[i] && <small>{NUM[i]}</small>}
              <input
                ref={(el) => (refs.current[i] = el)} value={g[i] || ''} autoComplete="off" autoCapitalize="characters" spellCheck="false" aria-label={`Row ${r + 1}, column ${c + 1}`}
                onMouseDown={() => now.i === i && document.activeElement === refs.current[i] && setNow({ i, down: !now.down })}
                onFocus={() => now.i !== i && setNow({ i, down: now.down })}
                onChange={(e) => {
                  const v = e.target.value.slice(-1).toUpperCase()
                  if (!/^[A-Z]$/.test(v)) return
                  set(v)
                  step(1)
                }}
              />
            </label>
          )
        }))}
      </div>
      <div>
        <h3>Mini crossword</h3>
        <p className="says" role="status">{done ? 'Finished. The kettle hasn’t even boiled.' : checked ? (Object.values(g).filter(Boolean).length === right ? 'All correct so far.' : 'The marked letters are wrong.') : `${word.n} ${word.down ? 'down' : 'across'}: ${word.clue}`}</p>
        <div className="cluelists">
          {[['Across', ACROSS], ['Down', DOWN]].map(([t, l]) => (
            <div key={t}><h4>{t}</h4>{l.map((w) => <button key={w.n} aria-current={w === word || undefined} onClick={() => go(w.cells[0], w.down)}><b>{w.n}</b> {w.clue}</button>)}</div>
          ))}
        </div>
        <div className="row">
          <button className="btn small" onClick={() => setChecked(true)}>Check letters</button>
          <button className="btn small" onClick={() => { setG({}); setChecked(false) }}>Start over</button>
        </div>
      </div>
    </div>
  )
}
