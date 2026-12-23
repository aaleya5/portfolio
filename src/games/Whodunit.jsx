import { useState } from 'react'
import { CLUES, CULPRIT, PEOPLE, PLAN, ROOMS, WHERE } from '../lib/puzzles.js'

const HUE = { Zoya: '#d9445f', Meera: '#2a8f86', Tara: '#8b62d6', Rohan: '#b86a12', Kabir: '#2a62b8', Plate: '#7a2a43' }
export default function Whodunit() {
  const [pos, setPos] = useState({})
  const [who, setWho] = useState('Zoya')
  const [say, setSay] = useState('')
  const at = (r, c) => PEOPLE.find((n) => pos[n]?.[0] === r && pos[n]?.[1] === c)
  const crossed = (r, c) => Object.values(pos).some((p) => p[0] === r || p[1] === c)
  const place = (r, c) => {
    const there = at(r, c)
    const next = { ...pos }
    setSay('')
    if (there) {
      delete next[there]
      setWho(there)
      return setPos(next)
    }
    delete next[who]
    if (Object.values(next).some((p) => p[0] === r || p[1] === c)) return setSay('Someone is already in that row or column.')
    next[who] = [r, c]
    setPos(next)
    const rest = PEOPLE.find((n) => !next[n])
    if (rest) setWho(rest)
  }
  const accuse = (n) => {
    if (Object.keys(pos).length < 6) return setSay('Place everyone first, then accuse.')
    const wrong = PEOPLE.filter((p) => pos[p][0] !== WHERE[p][0] || pos[p][1] !== WHERE[p][1]).length
    if (wrong) setSay(`${wrong} of them ${wrong === 1 ? 'isn’t' : 'aren’t'} where the clues say. Read them again.`)
    else setSay(n === CULPRIT ? `It was ${n}, alone in the Kitchen, crumbs everywhere. Case closed.` : `${n} has an alibi. Who was alone in the room with the plate?`)
  }
  return (
    <div className="split">
      <div className="plan" role="group" aria-label="Palace floor plan">
        {PLAN.flatMap((row, r) => [...row].map((k, c) => {
          const n = at(r, c)
          const wall = (r2, c2) => (PLAN[r2]?.[c2] ?? k) !== k
          const first = PLAN.join('').indexOf(k) === r * 6 + c
          return (
            <button
              key={r + '-' + c} className={['room-' + k, wall(r, c + 1) ? 'wr' : '', wall(r + 1, c) ? 'wb' : ''].join(' ')}
              onClick={() => place(r, c)} aria-label={`${ROOMS[k]}, row ${r + 1}, column ${c + 1}${n ? ', ' + n : ''}`}
            >
              {first && !n && <em>{ROOMS[k]}</em>}
              {n ? <span className="pawn" style={{ background: HUE[n] }}>{n}</span> : crossed(r, c) ? <i aria-hidden="true">×</i> : null}
            </button>
          )
        }))}
      </div>
      <div>
        <h3>Who ate the last sev usal?</h3>
        <p>A Murdoku-style mystery. Put all five guests and the plate on the plan. No two share a row or a column. Then accuse whoever was alone with the plate.</p>
        <div className="row tight" role="group" aria-label="Choose who to place">
          {PEOPLE.map((n) => <button key={n} className={'btn small' + (who === n ? ' main' : '')} aria-pressed={who === n} onClick={() => setWho(n)}>{n}{pos[n] ? ' ✓' : ''}</button>)}
        </div>
        <ol className="clues">{CLUES.map(([n, t]) => <li key={n}>{t}</li>)}</ol>
        <p className="says" role="status">{say || (Object.keys(pos).length === 6 ? 'Everyone is placed. Who did it?' : `Placing ${who === 'Plate' ? 'the plate' : who}`)}</p>
        <div className="row tight" role="group" aria-label="Accuse someone">
          {PEOPLE.slice(0, 5).map((n) => <button key={n} className="btn small" onClick={() => accuse(n)}>Accuse {n}</button>)}
          <button className="btn small" onClick={() => { setPos({}); setSay(''); setWho('Zoya') }}>Clear the plan</button>
        </div>
      </div>
    </div>
  )
}
