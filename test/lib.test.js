import test from 'node:test'
import assert from 'node:assert/strict'
import { search, bm25 } from '../src/lib/search.js'
import * as z from '../src/lib/puzzles.js'
import { projects, experience } from '../src/content.js'

test('keywords find exact names, meaning finds synonyms', () => {
  assert.ok(bm25('cheap breakfast').every((s) => s === 0))
  assert.match(search('cheap breakfast', 1)[0].text, /Sev usal/)
  assert.match(search('platform 2', 0)[0].text, /platform 2/)
  assert.match(search('speed up the database', 0.5)[0].text, /Postgres/)
  assert.match(search('clear my head', 0.5)[0].text, /Sursagar/)
})
test('Vadle marks repeated letters once each', () => {
  assert.deepEqual(z.mark('SASSY', 'SMASH'), ['hit', 'near', 'miss', 'hit', 'miss'])
  assert.deepEqual(z.mark('GARBA', 'GARBA'), Array(5).fill('hit'))
  assert.ok(z.WORDS.every(([w]) => /^[A-Z]{5}$/.test(w)))
})
for (const level of Object.keys(z.LEVELS))
  test(`sudoku ${level} has one solution`, () => {
    for (let n = 0; n < 5; n++) {
      const { puzzle, solution } = z.makeSudoku(level)
      assert.equal(z.solve(puzzle), 1)
      assert.ok(solution.every((v, i) => v && z.PEERS[i].every((p) => solution[p] !== v)))
      assert.ok(puzzle.every((v, i) => !v || v === solution[i]))
    }
  })
test('the mystery has exactly one answer, and it is the culprit', () => {
  const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])))
  const all = perms([0, 1, 2, 3, 4, 5])
  const found = []
  for (const rows of all) {
    if (rows[4] !== 5) continue // Kabir's own clue
    for (const cols of all) {
      const p = Object.fromEntries(z.PEOPLE.map((n, i) => [n, [rows[i], cols[i]]]))
      if (z.fitsClues(p)) found.push(p)
    }
  }
  assert.equal(found.length, 1)
  assert.deepEqual(found[0], z.WHERE)
  assert.equal(z.roomAt(found[0][z.CULPRIT]), z.roomAt(found[0].Plate))
})
test('Fours boards have 16 different tiles', () => {
  for (const b of z.FOURS) assert.equal(new Set(b.flatMap((g) => g[1])).size, 16)
})
test('crossword clues line up with the grid', () => {
  const at = (r, c) => z.MINI.rows[r]?.[c] ?? '#'
  z.MINI.across.forEach(([r, c]) => assert.ok(at(r, c) !== '#' && at(r, c - 1) === '#'))
  z.MINI.down.forEach(([r, c]) => assert.ok(at(r, c) !== '#' && at(r - 1, c) === '#'))
  const cols = z.MINI.down.map(([r, c]) => { let w = ''; while (at(r, c) !== '#') w += at(r++, c); return w })
  assert.deepEqual(cols, ['TAXES', 'ULTRA', 'BARRY', 'SET', 'DAY'])
})
test('content links resolve', () => {
  const slugs = projects.map((p) => p.slug)
  assert.equal(new Set(slugs).size, slugs.length)
  experience.forEach((e) => e.more && assert.ok(slugs.includes(e.more)))
})
test('every badminton shot clears the net and lands in', async () => {
  const { aim, fly, COURT } = await import('../src/lib/shuttle.js')
  const bad = []
  for (const kind of ['clear', 'lift', 'drop', 'smash'])
    for (const x of [160, 190, 220, 240])
      for (const tx of [30, 60, 90]) {
        const end = fly(aim(x, kind === 'smash' ? 72 : 100, tx, kind))
        if (end.net || end.x < COURT.left - 9 || end.x > COURT.net) bad.push([kind, x, tx, Math.round(end.x), end.net])
      }
  assert.deepEqual(bad, [])
})
test('the whole city paints at every time of day', async () => {
  const { TIMES, paintWorld, paintFar, paintExtras } = await import('../src/pixel/world.js')
  for (const t of Object.keys(TIMES)) {
    const full = (p) => p.data.some((v) => v > 0)
    assert.ok(full(paintWorld(t)) && full(paintFar(t)))
    assert.ok(Object.values(paintExtras(t)).flat(2).every(full))
  }
})
