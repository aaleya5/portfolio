import { useRef, useState } from 'react'
import { LEVELS, PEERS, makeSudoku } from '../lib/puzzles.js'

export default function Sudoku() {
  const fresh = (level) => {
    const g = makeSudoku(level)
    return { ...g, level, grid: g.puzzle.slice(), notes: {} }
  }
  const [g, setG] = useState(() => fresh('Gentle'))
  const [at, setAt] = useState(40)
  const [pencil, setPencil] = useState(false)
  const board = useRef(null)
  const { puzzle, solution, grid, notes } = g
  const clash = (i) => grid[i] && PEERS[i].some((p) => grid[p] === grid[i])
  const left = grid.filter((v) => !v).length
  const done = !left && grid.every((v, i) => v === solution[i])
  const put = (v) => {
    if (puzzle[at] || done) return
    if (pencil && v) {
      if (grid[at]) return
      const n = new Set(notes[at])
      n.has(v) ? n.delete(v) : n.add(v)
      return setG({ ...g, notes: { ...notes, [at]: [...n].sort() } })
    }
    const next = grid.slice()
    next[at] = next[at] === v ? 0 : v
    setG({ ...g, grid: next, notes: { ...notes, [at]: [] } })
  }
  const hint = () => {
    const i = !puzzle[at] && grid[at] !== solution[at] ? at : grid.findIndex((v, k) => v !== solution[k])
    if (i < 0) return
    const next = grid.slice()
    next[i] = solution[i]
    setG({ ...g, grid: next })
    setAt(i)
  }
  const key = (e) => {
    const d = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (d) {
      e.preventDefault()
      const n = (at + d + 81) % 81
      setAt(n)
      board.current.children[n].focus()
    } else if (/^[1-9]$/.test(e.key)) put(+e.key)
    else if (['Backspace', 'Delete', '0'].includes(e.key)) put(0)
  }
  return (
    <div className="split">
      <div className="sudoku" ref={board} role="group" aria-label="Sudoku board" onKeyDown={key}>
        {grid.map((v, i) => (
          <button
            key={i} tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}
            className={[puzzle[i] ? 'given' : '', i === at ? 'at' : PEERS[at].includes(i) ? 'peer' : '', v && v === grid[at] && i !== at ? 'same' : '', clash(i) ? 'bad' : '', i % 9 === 2 || i % 9 === 5 ? 'r' : '', (i > 17 && i < 27) || (i > 44 && i < 54) ? 'b' : ''].join(' ')}
            aria-label={`Row ${((i / 9) | 0) + 1}, column ${(i % 9) + 1}: ${v || 'empty'}${clash(i) ? ', clashes' : ''}`}
          >
            {v || <small>{(notes[i] || []).join('')}</small>}
          </button>
        ))}
      </div>
      <div>
        <h3>Sudoku</h3>
        <p>Made fresh each time, with exactly one solution. Clashes turn red.</p>
        <p className="says" role="status">{done ? 'Solved. Go again, harder?' : `${left} squares to fill`}</p>
        <div className="pad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => <button key={v} className="btn small" onClick={() => put(v)} disabled={grid.filter((x) => x === v).length >= 9 && !pencil}>{v}</button>)}
          <button className="btn small" onClick={() => put(0)}>Clear</button>
        </div>
        <div className="row">
          <button className={'btn small' + (pencil ? ' main' : '')} aria-pressed={pencil} onClick={() => setPencil(!pencil)}>Pencil notes</button>
          <button className="btn small" onClick={hint} disabled={done}>Fill one in</button>
        </div>
        <div className="row" role="group" aria-label="Start a new board">
          {Object.keys(LEVELS).map((l) => <button key={l} className={'btn small' + (g.level === l ? ' main' : '')} onClick={() => setG(fresh(l))}>New {l.toLowerCase()}</button>)}
        </div>
      </div>
    </div>
  )
}
