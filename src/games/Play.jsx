import { useState } from 'react'
import Vadle from './Vadle.jsx'
import Sudoku from './Sudoku.jsx'
import Whodunit from './Whodunit.jsx'
import Fours from './Fours.jsx'
import Mini from './Mini.jsx'
import Badminton from './Badminton.jsx'
import Mirror from './Mirror.jsx'

const GAMES = [
  ['badminton', 'Badminton', Badminton], ['mirror', 'Baddie mirror', Mirror], ['vadle', 'Vadle', Vadle], ['sudoku', 'Sudoku', Sudoku],
  ['whodunit', 'Whodunit', Whodunit], ['fours', 'Fours', Fours], ['mini', 'Mini crossword', Mini],
]
export default function Play() {
  const [on, setOn] = useState('badminton')
  const Game = GAMES.find((g) => g[0] === on)[2]
  const move = (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!d) return
    e.preventDefault()
    const i = (GAMES.findIndex((g) => g[0] === on) + d + GAMES.length) % GAMES.length
    setOn(GAMES[i][0])
    e.currentTarget.children[i].focus()
  }
  return (
    <div className="arcade" data-keys>
      <div className="tabs" role="tablist" aria-label="Choose a game" onKeyDown={move}>
        {GAMES.map(([id, name]) => (
          <button key={id} role="tab" id={'tab-' + id} aria-selected={on === id} aria-controls="game" tabIndex={on === id ? 0 : -1} onClick={() => setOn(id)}>{name}</button>
        ))}
      </div>
      <div className="panel game" role="tabpanel" id="game" aria-labelledby={'tab-' + on}><Game /></div>
    </div>
  )
}
