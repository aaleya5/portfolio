import { useMemo, useState } from 'react'
import { FOURS } from '../lib/puzzles.js'

const mix = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1])
export default function Fours() {
  const [n, setN] = useState(0)
  const groups = FOURS[n]
  const [order, setOrder] = useState(() => mix(groups.flatMap((g) => g[1])))
  const [sel, setSel] = useState([])
  const [found, setFound] = useState([])
  const [lives, setLives] = useState(4)
  const [say, setSay] = useState('')
  const over = !lives || found.length === 4
  const shown = useMemo(() => (lives ? found : [...found, ...groups.map((_, i) => i).filter((i) => !found.includes(i))]), [found, lives, groups])
  const left = order.filter((w) => !shown.some((i) => groups[i][1].includes(w)))
  const check = () => {
    const hits = groups.map((g) => g[1].filter((w) => sel.includes(w)).length)
    const i = hits.indexOf(4)
    if (i >= 0) {
      setFound([...found, i])
      setSel([])
      setSay(found.length === 3 ? 'All four. Lovely.' : 'That’s a group.')
    } else {
      setLives(lives - 1)
      setSay(lives === 1 ? 'Out of guesses. Here are the groups.' : Math.max(...hits) === 3 ? 'One away.' : 'Not a group.')
    }
  }
  const start = () => {
    const k = (n + 1) % FOURS.length
    setN(k)
    setOrder(mix(FOURS[k].flatMap((g) => g[1])))
    setSel([]); setFound([]); setLives(4); setSay('')
  }
  return (
    <div className="split">
      <div className="fours">
        {shown.map((i) => <div key={i} className={'group g' + i}><b>{groups[i][0]}</b>{groups[i][1].join(', ')}</div>)}
        {left.map((w) => <button key={w} aria-pressed={sel.includes(w)} disabled={over} onClick={() => setSel(sel.includes(w) ? sel.filter((x) => x !== w) : sel.length < 4 ? [...sel, w] : sel)}>{w}</button>)}
      </div>
      <div>
        <h3>Fours</h3>
        <p>Sixteen words, four hidden groups of four. Some words look like they fit in two places. They don’t.</p>
        <p className="says" role="status">{say || 'Pick four words'}{!over && `. ${lives} ${lives === 1 ? 'guess' : 'guesses'} left.`}</p>
        <div className="row">
          <button className="btn small main" disabled={sel.length !== 4 || over} onClick={check}>Check group</button>
          <button className="btn small" onClick={() => setOrder(mix(order))} disabled={over}>Shuffle</button>
          <button className="btn small" onClick={start}>New board</button>
        </div>
      </div>
    </div>
  )
}
