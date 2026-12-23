import { Pix } from './pix.js'

export const LOOKS = {
  tee: { blush: ['#f0b3ba', '#d58f9b'], marigold: ['#f6b73c', '#d18a1e'], teal: ['#4fb3a5', '#2f857c'], lilac: ['#b9a2ea', '#8d74c4'], ink: ['#3b3146', '#282032'] },
  shades: { maroon: '#8a3a4e', black: '#3a3444', hotpink: '#f0508c', teal: '#2a8f86', gold: '#f2c230' },
  clip: { star: 'star', flower: 'flower', bow: 'bow' },
}
export const DEFAULT_LOOK = { tee: 'blush', shades: 'maroon', clip: 'star' }

const O = '#1a1220'
const HAIR = '#1b1722'
const SHINE = '#3d364b'
const SKIN = '#fcdcc6'
const SKIN2 = '#ecb9a2'
const BLUSH = '#f4938f'

export const SPRITE_W = 50
export const SPRITE_H = 60

function clip(p, x, y, kind) {
  const w = '#ffffff'
  if (kind === 'flower') p.map(x - 2, y - 2, ['.wwp.', 'wwwpp', '.wyw.', 'pwwww', '.pww.'], { w: '#ff8fb0', p: '#ff6f9a', y: '#ffd34d' })
  else if (kind === 'bow') p.map(x - 3, y - 2, ['rr...rr', 'rrr.rrr', 'rrrdrrr', 'rrr.rrr', 'rr...rr'], { r: '#ff5f7e', d: '#a92a4a' })
  else p.map(x - 2, y - 2, ['..w..', 'wwwww', '.www.', '.www.', 'ww.ww'], { w })
}

function braid(p, x, y, n, sway, kind) {
  for (let i = 0; i < n; i++) {
    const ox = Math.round((sway * i) / n)
    p.ell(x + ox + (i % 2 ? 0.6 : -0.4), y + i * 4, 3, 2.4, HAIR)
    p.set(x + ox - 1, y + i * 4 - 1, SHINE)
    p.set(x + ox, y + i * 4, SHINE)
  }
  const ex = x + sway
  const ey = y + n * 4
  p.ell(ex, ey + 3, 2.6, 3, HAIR)
  p.rect(ex - 1, ey + 5, 2, 3, HAIR)
  clip(p, ex, ey - 1, kind)
}

/**
 * Aaleya, facing left. step: 0..3 walk phase or null when standing.
 * arm: 'wave0' | 'wave1' | 'down' | 'up' | 'swing' ; racket adds one to that arm.
 */
export function aaleya({ step = null, arm = 'wave0', look = DEFAULT_LOOK, racket = false } = {}) {
  const p = new Pix(SPRITE_W + (racket ? 14 : 0), SPRITE_H)
  if (racket) p.ox = 14
  const [T, T2] = LOOKS.tee[look.tee] || LOOKS.tee.blush
  const F = LOOKS.shades[look.shades] || LOOKS.shades.maroon
  const bob = step === 1 || step === 3 ? -1 : 0
  const sway = step === null ? 0 : [1, 0, -1, 0][step]
  const y0 = 2 + bob

  // back of the hair
  p.ell(25, y0 + 14, 18, 14, HAIR)
  p.ell(33, y0 + 19, 9, 10, HAIR)
  // far braid sits behind the body
  braid(p, 13, y0 + 28, 4, sway, look.clip)

  // legs and shoes
  const legs = step === null ? [[17, 0], [28, 0]] : [[[15, 0], [30, 0]], [[20, 0], [25, -2]], [[25, 0], [20, 0]], [[25, -2], [20, 0]]][step]
  legs.forEach(([lx, ly], i) => {
    p.rect(lx, 47, 4, 6 + ly, i ? SKIN : SKIN2)
    p.rect(lx - 3, 53 + ly, 8, 4, '#e59aa0')
    p.rect(lx - 3, 54 + ly, 3, 2, '#ffffff')
    p.rect(lx - 3, 56 + ly, 8, 1, '#ffffff')
    p.set(lx + 1, 53 + ly, '#ffffff')
  })

  // tee dress
  const by = 28 + bob
  for (let j = 0; j < 20; j++) {
    const half = 6.5 + j * 0.24
    p.rect(Math.round(23.5 - half), by + j, Math.round(half * 2), 1, j > 16 ? T2 : T)
  }
  p.rect(28, by + 5, 1, 12, T2)
  p.rect(20, by, 8, 1, '#ffffff')
  // the cat on the tee
  p.map(20, by + 6, ['c...c', 'ccccc', 'cwcwc', 'ccccc', '.ccc.'], { c: O, w: '#ffffff' })
  // near arm, down by the side
  p.rect(30, by + 1, 5, 6, T)
  p.rect(30, by + 6, 5, 1, T2)
  p.line(33, by + 7, 36 - sway, by + 12, SKIN, 3)

  // face
  p.ell(21.5, y0 + 16, 14.5, 11, SKIN)
  p.ell(35, y0 + 21, 2.4, 2.6, SKIN)
  p.set(35, y0 + 21, SKIN2)
  p.set(35, y0 + 22, SKIN2)
  // fringe: two swoops with a parting
  p.ell(24, y0 + 6, 15, 7, HAIR, (x, y) => !(Math.abs(x - 20.5) <= (y - y0 - 3) * 0.55))
  p.ell(35, y0 + 11, 5.5, 8, HAIR)
  p.rect(7, y0 + 8, 2, 11, HAIR)
  p.line(24, y0 + 2, 31, y0 + 3, SHINE)
  p.line(32, y0 + 4, 36, y0 + 8, SHINE)
  p.line(10, y0 + 6, 14, y0 + 3, SHINE)

  // the shades
  const lens = (x) => {
    p.rect(x + 1, y0 + 9, 11, 10, F)
    p.rect(x, y0 + 10, 13, 8, F)
    p.rect(x + 2, y0 + 10, 9, 8, '#1a1016')
    p.rect(x + 1, y0 + 11, 11, 6, '#1a1016')
    p.line(x + 6, y0 + 11, x + 3, y0 + 14, '#9b7d86')
    p.line(x + 7, y0 + 11, x + 4, y0 + 14, '#6d5058')
    p.line(x + 10, y0 + 12, x + 8, y0 + 14, '#6d5058')
  }
  lens(5)
  lens(20)
  p.rect(17, y0 + 12, 4, 2, F)
  p.line(32, y0 + 12, 37, y0 + 16, F, 2)
  // blush and the cat smile
  p.rect(8, y0 + 20, 5, 2, BLUSH)
  p.rect(23, y0 + 20, 5, 2, BLUSH)
  p.map(15, y0 + 20, ['o..o..o', '.oo.oo.'], { o: O })

  // near braid falls over the shoulder
  braid(p, 34, y0 + 27, 4, sway, look.clip)
  clip(p, 37, y0 + 11, look.clip)

  // the other arm does the talking
  const sleeve = () => p.ell(16, by + 4, 3, 3, T)
  if (arm === 'down') {
    sleeve()
    p.line(14, by + 6, 11 + sway, by + 12, SKIN, 3)
  } else if (arm === 'swing') {
    sleeve()
    p.line(14, by + 4, 6, by + 6, SKIN, 3)
    if (racket) racketAt(p, 5, by + 7, -5, 5)
  } else if (arm === 'up') {
    sleeve()
    p.line(13, by + 3, 6, by - 3, SKIN, 3)
    if (racket) racketAt(p, 6, by - 3, -4, -8)
  } else {
    const w = arm === 'wave1' ? 2 : 0
    sleeve()
    p.line(14, by + 3, 5 + w, by - 5, SKIN, 3)
    p.rect(3 + w, by - 8, 4, 4, SKIN)
    p.set(2 + w, by - 7, SKIN)
    p.set(4 + w, by - 9, SKIN)
    p.set(6 + w, by - 9, SKIN)
  }
  return p.outline(O)
}

function racketAt(p, x, y, dx, dy) {
  p.line(x, y, x + dx, y + dy, '#f2c230', 1)
  p.ell(x + dx * 1.2, y + dy * 1.3, 4, 4, '#f0508c')
  p.ell(x + dx * 1.2, y + dy * 1.3, 2.6, 2.6, '#ffeef2')
}

/** Square head-and-shoulders portrait, used for the logo, favicon and About. */
export function portrait(look = DEFAULT_LOOK, bg = '#f6b02c') {
  const p = new Pix(44, 44)
  p.rect(0, 0, 44, 44, bg)
  p.blit(aaleya({ arm: 'down', look }), -1, 4)
  return p
}

export function cat(frame = 0, sit = false) {
  const p = new Pix(24, 18)
  const c = '#241b2e'
  const h = '#443752'
  if (sit) {
    p.ell(11, 13, 5, 4.4, c)
    p.rect(7, 9, 7, 5, c)
    p.line(16, 16, 20, 12 - (frame % 2) * 2, c, 2)
    p.rect(4, 4, 9, 6, c)
    p.map(4, 2, ['c.......c', 'cc.....cc'], { c })
  } else {
    p.rect(7, 8, 12, 5, c)
    const l = frame % 2
    ;[7, 10, 15, 18].forEach((x, i) => p.rect(x + ((i + l) % 2 ? 1 : -1), 13, 2, 4, c))
    p.line(19, 8, 22, 3 + l, c, 2)
    p.rect(2, 4, 8, 6, c)
    p.map(2, 2, ['c.....c.', 'cc...cc.'], { c })
  }
  const ey = sit ? 6 : 6
  const ex = sit ? 5 : 3
  p.set(ex, ey, '#ffd34d').set(ex + 1, ey, '#ffd34d').set(ex + 4, ey, '#ffd34d').set(ex + 5, ey, '#ffd34d')
  p.set(ex + 2, ey + 2, '#f4938f')
  if (!sit) p.line(11, 9, 15, 9, h)
  return p
}

/** Magru, the Vishwamitri mugger. Facing left. */
export function croc({ open = false, step = 0, racket = false, swing = false } = {}) {
  const p = new Pix(56, 48)
  const g = '#5d9a58'
  const d = '#3c6f45'
  const b = '#dfe6a6'
  // tail, body, belly: he stands up for badminton
  p.line(34, 38, 50, 43, g, 4)
  p.line(44, 41, 53, 40, d, 2)
  p.ell(28, 30, 9, 13, g)
  p.ell(25, 31, 6, 11, b)
  for (let i = 0; i < 5; i++) p.rect(20, 23 + i * 4, 10, 1, '#c3cd86')
  for (let i = 0; i < 5; i++) p.rect(36, 20 + i * 4, 2, 2, d)
  p.rect(20 + (step % 2), 41, 6, 5, d)
  p.rect(30 - (step % 2), 41, 6, 5, d)
  // head
  p.ell(28, 12, 8, 7, g)
  p.rect(7, 10 - (open ? 3 : 0), 20, 5, g)
  p.rect(9, 15 + (open ? 2 : 0), 18, 3, b)
  p.rect(6, 9 - (open ? 3 : 0), 4, 2, d)
  for (let i = 0; i < 5; i++) p.rect(10 + i * 3, 15 - (open ? 3 : 0), 1, 2, '#ffffff')
  p.ell(25, 6, 3, 3, g)
  p.rect(23, 5, 3, 3, '#ffffff')
  p.rect(23, 6, 2, 2, '#1a1220')
  p.rect(33, 4, 2, 3, d)
  if (racket) {
    // sweatband and racket
    p.rect(21, 1, 0, 0, g)
    p.line(20, 26, 12, swing ? 28 : 22, g, 3)
    p.line(12, swing ? 29 : 22, swing ? 6 : 9, swing ? 33 : 14, '#8a5a2b')
    p.ell(swing ? 4 : 8, swing ? 36 : 9, 4, 4, '#2a8f86')
    p.ell(swing ? 4 : 8, swing ? 36 : 9, 2.6, 2.6, '#e9fffb')
  } else p.line(20, 26, 15, 30, d, 2)
  return p.outline('#1c2a22')
}
