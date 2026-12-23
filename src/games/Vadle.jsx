import { useState } from 'react'
import { WORDS, dayNumber, mark } from '../lib/puzzles.js'

const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', '+ZXCVBNM-']
const SAY = { hit: 'right place', near: 'wrong place', miss: 'not in the word' }
export default function Vadle() {
  const [n, setN] = useState(() => dayNumber() % WORDS.length)
  const [rows, setRows] = useState([])
  const [cur, setCur] = useState('')
  const [msg, setMsg] = useState('')
  const [hint, setHint] = useState(false)
  const [word, clue] = WORDS[n]
  const won = rows.at(-1) === word
  const over = won || rows.length === 6
  const best = {}
  rows.forEach((r) => mark(r, word).forEach((m, i) => { if (best[r[i]] !== 'hit' && !(best[r[i]] === 'near' && m === 'miss')) best[r[i]] = m }))
  const press = (k) => {
    if (over) return
    setMsg('')
    if (k === '-') setCur(cur.slice(0, -1))
    else if (k === '+') {
      if (cur.length < 5) return setMsg('Five letters needed')
      setRows([...rows, cur])
      setCur('')
    } else if (cur.length < 5) setCur(cur + k)
  }
  const type = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'Enter' && e.target.tagName === 'BUTTON') return
    const k = e.key === 'Enter' ? '+' : e.key === 'Backspace' ? '-' : /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : null
    if (k) {
      e.preventDefault()
      press(k)
    }
  }
  return (
    <div className="split" onKeyDown={type}>
      <div className="vadle" tabIndex="0" role="group" aria-label="Guess grid. Type letters here.">
        {Array.from({ length: 6 }, (_, r) => {
          const w = r < rows.length ? rows[r] : r === rows.length ? cur : ''
          const m = r < rows.length ? mark(w, word) : []
          return <div key={r} role="img" aria-label={r < rows.length ? [...w].map((c, i) => `${c} ${SAY[m[i]]}`).join(', ') : w || 'Empty row'}>{[0, 1, 2, 3, 4].map((i) => <span key={i} className={m[i] || (w[i] ? 'typed' : '')}>{w[i]}</span>)}</div>
        })}
      </div>
      <div>
        <h3>Vadle</h3>
        <p>Guess the five-letter word in six tries. A new one every day, all from Vadodara, code or the court.</p>
        <p className="says" role="status">{won ? ['Baddie behaviour.', 'Sharp.', 'Very good.', 'Nice.', 'Got there.', 'Close one!'][rows.length - 1] + ` It was ${word}.` : over ? `It was ${word}. Tomorrow, then.` : msg || (hint ? clue + '.' : `Try ${rows.length + 1} of 6`)}</p>
        <div className="keys">
          {KEYS.map((r) => <div key={r}>{[...r].map((k) => <button key={k} className={best[k] || ''} onClick={() => press(k)} aria-label={k === '+' ? 'Enter guess' : k === '-' ? 'Delete letter' : k}>{k === '+' ? 'Enter' : k === '-' ? 'Del' : k}</button>)}</div>)}
        </div>
        <div className="row">
          {!over && <button className="btn small" onClick={() => setHint(true)} disabled={hint}>Give me a hint</button>}
          <button className="btn small" onClick={() => { setN((n + 1) % WORDS.length); setRows([]); setCur(''); setHint(false); setMsg('') }}>New word</button>
        </div>
      </div>
    </div>
  )
}
