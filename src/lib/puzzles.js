// ---- Vadle: five letters, six tries ------------------------------------------
export const WORDS = [
  ['GARBA', 'Nine nights of it in Vadodara'], ['SMASH', 'The loudest shot on court'], ['QUERY', 'What you ask a database'],
  ['BRAID', 'Two of these, with stars'], ['INDEX', 'Makes the slow search fast'], ['MANGO', 'Best with puri, in May'],
  ['PIXEL', 'You are looking at thousands'], ['RALLY', 'Keep the shuttle up'], ['TOWER', 'The palace has a tall one'],
  ['KITES', 'All over the sky on 14 January'], ['MERGE', 'Done after the review'], ['SHADE', 'Under a banyan, or on your face'],
  ['TOKEN', 'Proof you signed in'], ['COURT', 'Has a net in the middle'], ['CACHE', 'Remembers so you don’t have to'],
  ['TRAIN', 'Leaves from platform 2'], ['ROYAL', 'Like a certain Vadodara family'], ['STACK', 'Last in, first out'],
]
/** Marks each letter 'hit', 'near' or 'miss', counting repeats properly. */
export function mark(guess, answer) {
  const out = Array(5).fill('miss')
  const left = {}
  for (let i = 0; i < 5; i++) if (guess[i] === answer[i]) out[i] = 'hit'
    else left[answer[i]] = (left[answer[i]] || 0) + 1
  for (let i = 0; i < 5; i++) if (out[i] !== 'hit' && left[guess[i]] > 0) {
    out[i] = 'near'
    left[guess[i]]--
  }
  return out
}
export const dayNumber = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000)

// ---- Sudoku -------------------------------------------------------------------
export const PEERS = Array.from({ length: 81 }, (_, i) => {
  const r = (i / 9) | 0, c = i % 9, s = new Set()
  for (let k = 0; k < 9; k++) {
    s.add(r * 9 + k)
    s.add(k * 9 + c)
    s.add((((r / 3) | 0) * 3 + ((k / 3) | 0)) * 9 + ((c / 3) | 0) * 3 + (k % 3))
  }
  s.delete(i)
  return [...s]
})
const shuffle = (a, rnd) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
/** Counts solutions, stopping at `limit`. Leaves the first one in `keep`. */
export function solve(grid, limit = 2, rnd = null, keep = null) {
  const g = grid.slice()
  let n = 0
  const go = () => {
    let best = -1, opts = null
    for (let i = 0; i < 81; i++) if (!g[i]) {
      const used = new Set(PEERS[i].map((p) => g[p]))
      const o = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => !used.has(v))
      if (!opts || o.length < opts.length) {
        best = i
        opts = o
        if (o.length < 2) break
      }
    }
    if (best < 0) {
      if (!n && keep) keep.push(...g)
      return ++n >= limit
    }
    if (rnd) shuffle(opts, rnd)
    for (const v of opts) {
      g[best] = v
      if (go()) return true
    }
    g[best] = 0
    return false
  }
  go()
  return n
}
export const LEVELS = { Gentle: 42, Steady: 34, Fiendish: 28 }
export function makeSudoku(level = 'Gentle', rnd = Math.random) {
  const solution = []
  solve(Array(81).fill(0), 1, rnd, solution)
  const puzzle = solution.slice()
  let left = 81
  for (const i of shuffle([...Array(81).keys()], rnd)) {
    if (left <= LEVELS[level]) break
    const was = puzzle[i]
    puzzle[i] = 0
    if (solve(puzzle) === 1) left--
    else puzzle[i] = was
  }
  return { puzzle, solution }
}

// ---- Whodunit: a murder-mystery sudoku ---------------------------------------
export const ROOMS = {
  D: 'Durbar Hall', L: 'Library', K: 'Kitchen', V: 'Verandah', G: 'Garden',
}
export const PLAN = ['DDDLLL', 'DDDLLL', 'KKVVLG', 'KKVVGG', 'KVVVGG', 'KKVGGG']
export const PEOPLE = ['Zoya', 'Meera', 'Tara', 'Rohan', 'Kabir', 'Plate']
export const CLUES = [
  ['Zoya', 'Zoya was in the Durbar Hall.'],
  ['Meera', 'Meera was reading in the Library, exactly one row below Zoya’s.'],
  ['Tara', 'Tara was on the Verandah, one column to the left of Meera’s, in a row above the plate’s.'],
  ['Rohan', 'Rohan was in the Garden against the right-hand wall, in a row below the plate’s.'],
  ['Kabir', 'Kabir was somewhere in the bottom row.'],
  ['Plate', 'The plate was in the Kitchen against the left-hand wall. One person was alone in there with it.'],
]
export const CULPRIT = 'Kabir'
// where everyone was: name -> [row, column]
export const WHERE = { Zoya: [0, 2], Meera: [1, 4], Tara: [2, 3], Plate: [3, 0], Rohan: [4, 5], Kabir: [5, 1] }
export const roomAt = ([r, c]) => PLAN[r][c]
/** True when a full placement satisfies every clue and the row/column rule. */
export function fitsClues(p) {
  const { Zoya: z, Meera: m, Tara: t, Rohan: r, Kabir: k, Plate: x } = p
  const all = Object.values(p)
  return (
    new Set(all.map((a) => a[0])).size === 6 && new Set(all.map((a) => a[1])).size === 6 &&
    roomAt(z) === 'D' && roomAt(m) === 'L' && m[0] === z[0] + 1 && roomAt(t) === 'V' && t[1] === m[1] - 1 && t[0] < x[0] &&
    roomAt(r) === 'G' && r[1] === 5 && r[0] > x[0] && k[0] === 5 && roomAt(x) === 'K' && x[1] === 0 &&
    [z, m, t, r, k].filter((a) => roomAt(a) === 'K').length === 1
  )
}

// ---- Fours: find four groups of four ------------------------------------------
export const FOURS = [
  [
    ['On a farsan plate', ['KHAMAN', 'FAFDA', 'SEV USAL', 'HANDVO']],
    ['Badminton shots', ['SMASH', 'CLEAR', 'LIFT', 'DRIVE']],
    ['SQL keywords', ['SELECT', 'JOIN', 'DROP', 'TABLE']],
    ['Part of the look', ['SHADES', 'BRAIDS', 'STARS', 'SNEAKERS']],
  ],
  [
    ['Vadodara landmarks', ['MANDVI', 'SURSAGAR', 'KALA GHODA', 'KIRTI MANDIR']],
    ['Kinds of tree', ['BANYAN', 'BINARY', 'DECISION', 'FAMILY']],
    ['At a garba ground', ['DANDIYA', 'DHOL', 'CHANIYA CHOLI', 'TAALI']],
    ['Where data lives', ['POSTGRES', 'MONGO', 'REDIS', 'SQLITE']],
  ],
]

// ---- Mini crossword -------------------------------------------------------------
export const MINI = {
  rows: ['#TUB#', 'SALAD', 'EXTRA', 'TERRY', '#SAY#'],
  across: [
    [0, 1, 'Where the bath happens'], [1, 0, 'Kachumber, for one'], [2, 0, 'Like the sev you always ask for'],
    [3, 0, 'Looped cotton cloth, as in towels'], [4, 1, 'Speak'],
  ],
  down: [
    [0, 1, 'What GST collects'], [0, 2, 'Prefix with violet, which is why there are shades'],
    [0, 3, 'Allen, better known as the Flash'], [1, 0, 'What the sun did, an hour before garba'], [1, 4, 'It follows every night of garba'],
  ],
}
