import { Pix, rgb } from './pix.js'

export const WORLD_H = 200
export const GROUND = 166 // where the promenade starts
export const FEET = 184 // where Aaleya's shoes land
export const WORLD_W = 2360

/** The landmarks, in walking order. Each one is the door to a section. */
export const PLACES = [
  { id: 'home', x: 120, from: 0, to: 420, name: 'Laxmi Vilas Palace', short: 'Palace', leads: 'Home', star: [330, 92] },
  { id: 'about', x: 545, from: 420, to: 700, name: 'Faculty of Arts, MSU', short: 'Arts Faculty', leads: 'About me', star: [640, 94] },
  { id: 'experience', x: 850, from: 700, to: 1080, name: 'Vadodara Junction', short: 'Station', leads: 'Experience', star: [960, 92] },
  { id: 'projects', x: 1240, from: 1080, to: 1440, name: 'Mandvi Gate', short: 'Mandvi', leads: 'Projects', star: [1160, 92] },
  { id: 'play', x: 1740, from: 1440, to: 1950, name: 'Kamati Baug', short: 'Kamati Baug', leads: 'Play', star: [1822, 90] },
  { id: 'contact', x: 2140, from: 1950, to: WORLD_W, name: 'Sursagar Lake', short: 'Sursagar', leads: 'Get in touch', star: [2250, 92] },
]

// ---- time of day -----------------------------------------------------------
export const TIMES = {
  morning: {
    label: 'Morning', mul: [1, 1, 1], add: [0, 0, 0], lit: false,
    sky: ['#7cc7e0', '#9ed8e4', '#c4e6e2', '#f3e2d6', '#ffd3cf'], far: '#a9cbd0', mid: '#d8b9bb',
  },
  evening: {
    label: 'Evening', mul: [0.88, 0.66, 0.74], add: [14, 0, 18], lit: true,
    sky: ['#4a2f78', '#8a3d83', '#cf5a7d', '#f58a63', '#ffc065'], far: '#a0507d', mid: '#7a3a68',
  },
  night: {
    label: 'Navratri night', mul: [0.44, 0.4, 0.66], add: [8, 4, 26], lit: true,
    sky: ['#0f0b2b', '#17113b', '#21184d', '#2e2162', '#432c78'], far: '#251c54', mid: '#2d2058',
  },
}
const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')
export function grader(time) {
  const { mul, add } = TIMES[time]
  const memo = new Map()
  return (c) => {
    if (!memo.has(c)) {
      const v = rgb(c)
      memo.set(c, hex(v[0] * mul[0] + add[0], v[1] * mul[1] + add[1], v[2] * mul[2] + add[2]))
    }
    return memo.get(c)
  }
}

function seeded(s) {
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

// ---- building blocks ---------------------------------------------------------
const GLOW = ['#ffd76a', '#ffb648']
function painter(p, lit) {
  const glass = (x, y, w, h, on = true) => {
    p.rect(x, y, w, h, lit && on ? GLOW[(x + y) % 5 ? 0 : 1] : '#5a4258', lit && on)
  }
  const arch = (x, y, w, h, on = true) => {
    glass(x, y + 1, w, h - 1, on)
    glass(x + 1, y, w - 2, 1, on)
  }
  const dome = (cx, base, r, c, c2, fin = '#d9a52c') => {
    for (let j = 0; j <= r * 1.25; j++) {
      const t = j / (r * 1.25)
      const w = r * Math.sqrt(Math.max(0, 1 - t * t)) * (1 + 0.14 * Math.sin(t * Math.PI))
      p.rect(cx - w, base - j, w * 2, 1, c)
      p.rect(cx + w * 0.3, base - j, w * 0.7, 1, c2)
      p.rect(cx - w * 0.55, base - j, Math.max(1, w * 0.18), 1, '#ffffff', false)
    }
    const top = base - r * 1.25
    p.rect(cx - 0.5, top - 4, 1, 4, fin)
    p.rect(cx - 1.5, top - 1, 3, 1, fin)
  }
  const chhatri = (cx, base, w, c, roof, roof2) => {
    p.rect(cx - w / 2 - 1, base - 1, w + 2, 1, c)
    for (let i = 0; i <= 2; i++) p.rect(cx - w / 2 + (i * (w - 1)) / 2, base - 6, 1, 5, c)
    p.rect(cx - w / 2 - 1, base - 7, w + 2, 1, c)
    dome(cx, base - 8, w / 2 - 0.5, roof, roof2)
  }
  const tree = (x, base, r, a = '#4f9a5b', b = '#357a4c', seed = 3) => {
    const R = seeded(seed + x)
    p.rect(x - 1, base - r, 3, r, '#6b4632')
    p.ell(x, base - r * 1.6, r, r * 0.85, b)
    for (let i = 0; i < r * 2.2; i++) p.ell(x + (R() - 0.5) * r * 1.7, base - r * 1.7 + (R() - 0.6) * r * 1.1, 1 + R() * 2.4, 1 + R() * 1.4, a)
  }
  const palm = (x, base, h) => {
    for (let j = 0; j < h; j++) p.rect(x + Math.round(Math.sin(j / 14) * 2), base - j, 2, 1, j % 4 ? '#8a6446' : '#6d4c36')
    const tx = x + Math.round(Math.sin(h / 14) * 2) + 1
    ;[[-11, 3], [-9, -4], [-4, -8], [5, -8], [10, -4], [12, 3]].forEach(([dx, dy]) => {
      p.line(tx, base - h, tx + dx, base - h + dy, '#357a4c', 2)
      p.line(tx, base - h + 1, tx + dx, base - h + dy + 2, '#4f9a5b')
    })
  }
  const lamp = (x) => {
    p.rect(x, GROUND - 38, 2, 38, '#4a3a50')
    p.rect(x - 2, GROUND - 2, 6, 2, '#4a3a50')
    p.rect(x - 5, GROUND - 38, 12, 1, '#4a3a50')
    ;[x - 6, x + 5].forEach((lx) => {
      p.rect(lx, GROUND - 37, 3, 4, lit ? '#ffe9a8' : '#f7efe2', lit)
      p.rect(lx, GROUND - 38, 3, 1, '#4a3a50')
    })
    if (lit)
      for (let j = 0; j < 30; j++) for (let i = -9 - j / 4; i < 11 + j / 4; i++) if ((((x + i) | 0) + j) % 4 === 0 && j % 2 === 0) p.set(x + i, GROUND - 32 + j, '#e8b45c', true)
  }
  const garland = (x0, x1, y, sag) => {
    const cols = ['#ffb629', '#ff6b8b', '#fff0c2', '#4fc4b0']
    for (let x = x0; x <= x1; x += 3) {
      const t = (x - x0) / (x1 - x0)
      p.rect(x, y + Math.sin(t * Math.PI) * sag, 2, 2, cols[(x / 3) % 4 | 0], lit)
    }
  }
  return { glass, arch, dome, chhatri, tree, palm, lamp, garland }
}

// ---- landmarks -----------------------------------------------------------------
function palace(p, k, x) {
  const G = GROUND
  const s = '#e2b98b', s2 = '#c9966b', b = '#b8664d', r = '#c25e52', r2 = '#98424a', cr = '#f4dcb8'
  // long two-storey body
  p.rect(x, G - 50, 206, 50, s)
  p.rect(x, G - 50, 206, 3, cr)
  p.rect(x, G - 27, 206, 2, cr)
  p.rect(x, G - 5, 206, 5, b)
  for (let i = 0; i < 206; i += 4) p.rect(x + i, G - 53, 2, 3, cr)
  for (let i = 5; i < 200; i += 10) {
    p.rect(x + i - 1, G - 45, 8, 16, s2)
    k.arch(x + i, G - 44, 6, 14, i % 30 !== 5)
    p.rect(x + i - 1, G - 23, 8, 18, s2)
    k.arch(x + i, G - 22, 6, 17, i % 40 !== 25)
  }
  // end pavilions
  ;[[x - 6, 30], [x + 182, 30]].forEach(([px, w]) => {
    p.rect(px, G - 66, w, 66, s)
    p.rect(px, G - 66, w, 3, cr)
    p.rect(px, G - 38, w, 2, cr)
    p.rect(px + w - 5, G - 63, 5, 63, s2)
    ;[4, 12, 20].forEach((i) => {
      k.arch(px + i, G - 58, 5, 16)
      k.arch(px + i, G - 30, 5, 24, i === 12)
    })
    k.chhatri(px + 4, G - 66, 7, cr, r, r2)
    k.chhatri(px + w - 4, G - 66, 7, cr, r, r2)
    k.dome(px + w / 2, G - 67, 9, r, r2)
  })
  // middle block with the big dome
  p.rect(x + 104, G - 72, 58, 72, s)
  p.rect(x + 104, G - 72, 58, 3, cr)
  p.rect(x + 154, G - 69, 8, 69, s2)
  for (let i = 0; i < 5; i++) k.arch(x + 109 + i * 10, G - 63, 6, 15)
  for (let i = 0; i < 5; i++) k.arch(x + 109 + i * 10, G - 40, 6, 13)
  p.rect(x + 116, G - 22, 30, 22, b)
  for (let i = 0; i < 3; i++) k.arch(x + 118 + i * 9, G - 19, 7, 19)
  p.rect(x + 119, G - 78, 28, 6, cr)
  for (let i = 0; i < 6; i++) k.glass(x + 121 + i * 4, G - 77, 2, 4)
  k.dome(x + 133, G - 79, 14, r, r2)
  k.chhatri(x + 108, G - 72, 8, cr, r, r2)
  k.chhatri(x + 158, G - 72, 8, cr, r, r2)
  // the tall tower
  const tx = x + 62
  p.rect(tx, G - 104, 24, 104, s)
  p.rect(tx + 18, G - 104, 6, 104, s2)
  p.rect(tx - 2, G - 50, 28, 2, cr)
  for (let j = 0; j < 4; j++) {
    p.rect(tx - 1, G - 104 + j * 18, 26, 2, cr)
    k.arch(tx + 3, G - 98 + j * 18, 5, 10)
    k.arch(tx + 11, G - 98 + j * 18, 5, 10)
  }
  p.rect(tx - 4, G - 108, 32, 4, cr)
  p.rect(tx - 4, G - 105, 32, 1, s2)
  p.rect(tx + 3, G - 119, 18, 11, s)
  for (let i = 0; i < 3; i++) k.arch(tx + 5 + i * 5, G - 117, 4, 9)
  k.chhatri(tx - 1, G - 108, 5, cr, r, r2)
  k.chhatri(tx + 25, G - 108, 5, cr, r, r2)
  p.rect(tx + 1, G - 121, 22, 2, cr)
  k.dome(tx + 12, G - 122, 9, r, r2)
  // strung with bulbs once the sun goes down
  if (k.lit) {
    const bulbs = (x0, x1, y) => { for (let i = x0; i < x1; i += 3) p.set(i, y, '#ffe9a8', true) }
    ;[53, 27].forEach((h) => bulbs(x, x + 206, G - h))
    ;[x - 6, x + 182].forEach((q) => [66, 38].forEach((h) => bulbs(q, q + 30, G - h)))
    bulbs(x + 104, x + 162, G - 72)
    bulbs(tx - 4, tx + 28, G - 108)
    for (let j = 0; j < 104; j += 3) p.set(tx, G - j, '#ffe9a8', true).set(tx + 23, G - j, '#ffe9a8', true)
  }
  // flag
  p.rect(tx + 12, G - 146, 1, 9, '#6b4a3a')
  p.rect(tx + 13, G - 146, 7, 4, '#f08a24')
}

function banyan(p, k, x) {
  const G = GROUND
  const R = seeded(77)
  for (let i = 0; i < 7; i++) p.line(x - 5 + i * 2, G, x - 3 + i, G - 34, i % 2 ? '#6b4a38' : '#83604a', 2)
  p.line(x, G - 28, x - 26, G - 42, '#6b4a38', 3)
  p.line(x, G - 28, x + 26, G - 42, '#6b4a38', 3)
  p.ell(x, G - 48, 44, 15, '#2f6f49')
  for (let i = 0; i < 100; i++) p.ell(x + (R() - 0.5) * 78, G - 52 + (R() - 0.5) * 20, 2 + R() * 3, 1 + R() * 2, R() > 0.4 ? '#46905a' : '#5fae69')
  // hanging roots, the reason this city is called Vad-odara
  for (let i = 0; i < 13; i++) {
    const rx = x - 36 + i * 6
    if (Math.abs(rx - x) > 6) p.rect(rx, G - 37, 1, 12 + R() * 25, i % 2 ? '#8b6a50' : '#6b4a38')
  }
}

function arts(p, k, x) {
  const G = GROUND
  const s = '#dba182', s2 = '#b97560', cr = '#f3dcc0', d = '#cdd4cb', d2 = '#9fb0ae'
  p.rect(x, G - 34, 190, 34, s)
  p.rect(x, G - 34, 190, 2, cr)
  for (let i = 0; i < 190; i += 5) p.rect(x + i, G - 36, 3, 2, cr)
  for (let i = 6; i < 185; i += 12) {
    p.rect(x + i - 1, G - 28, 10, 28, s2)
    k.arch(x + i, G - 27, 8, 24, i % 36 !== 6)
    p.rect(x + i - 1, G - 14, 10, 2, cr)
  }
  // stepped centre holding India's second largest dome
  p.rect(x + 50, G - 58, 90, 58, s)
  p.rect(x + 50, G - 58, 90, 3, cr)
  p.rect(x + 130, G - 55, 10, 55, s2)
  for (let i = 0; i < 7; i++) k.arch(x + 55 + i * 12, G - 51, 7, 14)
  p.rect(x + 80, G - 34, 30, 34, s2)
  p.rect(x + 78, G - 36, 34, 2, cr)
  k.arch(x + 86, G - 30, 18, 30)
  p.rect(x + 62, G - 66, 66, 8, cr)
  for (let i = 0; i < 13; i++) k.glass(x + 65 + i * 5, G - 64, 2, 5)
  k.dome(x + 95, G - 67, 29, d, d2)
  ;[[x + 54, 8], [x + 136, 8], [x + 12, 7], [x + 178, 7]].forEach(([cx, r], i) => {
    const b = i < 2 ? G - 58 : G - 36
    p.rect(cx - r, b - 4, r * 2, 4, cr)
    k.dome(cx, b - 5, r - 1, d, d2)
  })
}

function station(p, k, x) {
  const G = GROUND
  const s = '#eccb9c', s2 = '#cfa072', r = '#a94a45'
  p.rect(x, G - 46, 250, 46, s)
  p.rect(x, G - 46, 250, 3, r)
  for (let i = 8; i < 245; i += 13) if (i < 95 || i > 146) {
    k.arch(x + i, G - 38, 7, 12, i % 4 !== 1)
    p.rect(x + i - 1, G - 25, 9, 1, s2)
  }
  // clock tower
  p.rect(x + 100, G - 78, 46, 78, s)
  p.rect(x + 138, G - 78, 8, 78, s2)
  p.rect(x + 98, G - 80, 50, 3, r)
  p.ell(x + 123, G - 65, 9, 9, r)
  p.ell(x + 123, G - 65, 7, 7, k.lit ? '#ffe9a8' : '#fff7e6')
  p.line(x + 123, G - 65, x + 123, G - 70, '#2a1a26')
  p.line(x + 123, G - 65, x + 127, G - 63, '#2a1a26')
  k.dome(x + 123, G - 81, 12, r, '#84353c')
  k.chhatri(x + 103, G - 80, 6, s, r, '#84353c')
  k.chhatri(x + 143, G - 80, 6, s, r, '#84353c')
  // platform roof
  p.rect(x - 8, G - 26, 266, 4, '#7f6472')
  for (let i = -8; i < 258; i += 6) p.rect(x + i, G - 22, 3, 2, '#7f6472')
  for (let i = 6; i < 256; i += 40) p.rect(x + i, G - 22, 2, 22, '#5d4757')
  p.rect(x - 8, G - 3, 266, 3, '#b59a92')
  // the yellow name board every Indian station has
  p.rect(x + 34, G - 21, 2, 18, '#4a3a50')
  p.rect(x + 78, G - 21, 2, 18, '#4a3a50')
  p.rect(x + 25, G - 38, 64, 28, '#1a1220')
  p.rect(x + 26, G - 37, 62, 26, '#ffd21f', k.lit)
  GUJ.forEach((row, j) => [...row].forEach((c, i) => c === '#' && p.set(x + 36 + i, G - 36 + j, '#1a1220', true)))
  p.text(x + 35, G - 18, 'VADODARA JN', '#1a1220', true)
}

// "Vadodara" in Gujarati script at sign size, rasterised from Mukta Vaani
const GUJ = `
.............###.........................
..............###........................
................##.......................
.................##......................
.###.##....####..##....####..####...##...
####.##...####...##...#####...####..##...
##...##..##......##...##........##..##...
##...##...###....##...####...#..##..##...
##...##....####..##...####..######..##...
#######.......##.##...##.....####...##...
..#..##..##...##.##..###......##....##...
.....##..######..###..######..####..###..
......##..####....###..####....####..###.`.trim().split('\n')

function mandvi(p, k, x) {
  const G = GROUND
  // old-city houses with carved wooden balconies
  const pol = (hx, w, h, c, c2, roof) => {
    p.rect(hx, G - h, w, h, c)
    p.rect(hx + w - 4, G - h, 4, h, c2)
    p.rect(hx - 2, G - h - 3, w + 4, 3, roof)
    for (let i = 0; i < w + 4; i += 3) p.rect(hx - 2 + i, G - h, 2, 1, roof)
    for (let j = 0; j < Math.floor((h - 26) / 19); j++) {
      const y = G - h + 6 + j * 19
      for (let i = 5; i < w - 8; i += 11) k.arch(hx + i, y, 6, 9, (i + j) % 3 !== 0)
      p.rect(hx + 2, y + 10, w - 6, 1, '#6b3f30')
      for (let i = 2; i < w - 4; i += 2) p.rect(hx + i, y + 11, 1, 3, '#8a5641')
      p.rect(hx + 2, y + 14, w - 6, 1, '#6b3f30')
    }
  }
  const shop = (sx, w, a, b, goods) => {
    p.rect(sx, G - 20, w, 20, '#5b3a46')
    k.glass(sx + 1, G - 14, w - 2, 9)
    p.rect(sx, G - 6, w, 6, '#8a5641')
    for (let i = 0; i < w; i += 3) p.rect(sx + i, G - 8 - (i % 2), 2, 2 + (i % 2), goods[(i / 3) % goods.length | 0])
    for (let i = -2; i < w + 2; i++) p.rect(sx + i, G - 22, 1, 6 + (((i + 2) >> 2) % 2), ((i + 2) >> 2) % 2 ? a : b)
  }
  pol(x + 4, 46, 72, '#7fb7a8', '#5f9489', '#7a3b34')
  pol(x + 52, 38, 58, '#efc06b', '#cf9a45', '#7a3b34')
  pol(x + 212, 40, 64, '#e79aa0', '#c77580', '#7a3b34')
  pol(x + 254, 50, 78, '#9f8fc7', '#7d6da8', '#7a3b34')
  shop(x + 6, 40, '#d9445f', '#fff1e4', ['#ffb629', '#ff7a3c', '#6fbf5a'])
  shop(x + 53, 34, '#2a8f86', '#fff1e4', ['#ff8fb0', '#b9a2ea', '#ffd34d'])
  shop(x + 214, 35, '#f0a12a', '#fff1e4', ['#d9445f', '#4fc4b0', '#ffd34d'])
  shop(x + 256, 44, '#6a4fb0', '#fff1e4', ['#ffb629', '#ff6b8b', '#fff0c2'])
  // the gate: a pavilion open on all sides, floors stacked on top
  const s = '#f3dfae', s2 = '#d6b27a', cr = '#fff4d6', b = '#b5553f'
  const gx = x + 100
  p.rect(gx, G - 46, 100, 46, s)
  p.rect(gx + 90, G - 46, 10, 46, s2)
  ;[6, 38, 70].forEach((i) => {
    p.rect(gx + i - 1, G - 37, 26, 37, s2)
    for (let j = 0; j < 34; j++) {
      const cut = j < 9 ? Math.round((9 - j) * 1.1) : 0
      p.rect(gx + i + 1 + cut, G - 34 + j, 22 - cut * 2, 1, k.lit ? '#6b3a56' : '#8f6a72')
    }
  })
  p.rect(gx - 3, G - 49, 106, 3, cr)
  p.rect(gx - 3, G - 46, 106, 1, b)
  ;[[14, 72, 20], [24, 52, 18], [33, 34, 15]].reduce((y, [i, w, h]) => {
    p.rect(gx + i, y - h, w, h, s)
    p.rect(gx + i + w - 5, y - h, 5, h, s2)
    p.rect(gx + i - 2, y - h - 2, w + 4, 2, cr)
    p.rect(gx + i - 2, y - h, w + 4, 1, b)
    const n = Math.floor((w - 6) / 10)
    for (let q = 0; q < n; q++) k.arch(gx + i + 4 + q * 10 + ((w - 6) % 10) / 2, y - h + 4, 6, h - 7)
    return y - h - 2
  }, G - 49)
  p.rect(gx + 40, G - 116, 20, 8, s)
  for (let j = 0; j < 9; j++) p.rect(gx + 38 + j, G - 117 - j, 24 - j * 2, 1, b)
  p.rect(gx + 49, G - 133, 1, 8, '#d9a52c')
  k.garland(gx - 6, gx + 104, G - 45, 5)
  k.garland(x + 90, gx + 14, G - 58, 8)
  k.garland(gx + 86, x + 214, G - 58, 8)
}

function river(p, k, x, w) {
  const G = GROUND
  p.rect(x - 8, G - 40, w + 16, 14, '#46905a')
  for (let i = -8; i < w + 8; i += 3) p.rect(x + i, G - 42 - ((i * 5) % 7 + 7) % 7 / 2, 2, 6, i % 2 ? '#5fae69' : '#46905a')
  p.rect(x - 8, G - 30, w + 16, 30, '#5fa9a4')
  const R = seeded(23)
  for (let i = 0; i < 60; i++) p.rect(x - 8 + R() * (w + 6), G - 29 + R() * 28, 3 + R() * 7, 1, R() > 0.5 ? '#8fcdc0' : '#478f90')
  // bridge railing with arches
  p.rect(x - 6, G - 14, w + 12, 3, '#e2c6a6')
  for (let i = -6; i < w + 6; i += 8) p.rect(x + i, G - 11, 4, 11, i % 16 ? '#d1ad8b' : '#c29a78')
  ;[x - 10, x + w + 4].forEach((c) => {
    p.rect(c, G - 24, 8, 24, '#d1ad8b')
    p.rect(c - 1, G - 26, 10, 2, '#f4dcb8')
    p.ell(c + 4, G - 29, 3, 3, k.lit ? '#ffe9a8' : '#fff7e6')
  })
}

function baug(p, k, x) {
  const G = GROUND
  p.rect(x, G - 8, 370, 8, '#5fae69')
  for (let i = 0; i < 370; i += 3) p.set(x + i, G - 9, '#46905a')
  // Baroda Museum behind the trees
  const s = '#c98f72', s2 = '#a36a58', cr = '#f0d8bd'
  p.rect(x + 30, G - 56, 96, 50, s)
  p.rect(x + 30, G - 56, 96, 3, cr)
  p.rect(x + 118, G - 53, 8, 47, s2)
  for (let i = 0; i < 8; i++) {
    k.arch(x + 35 + i * 11, G - 48, 6, 13, i % 3 !== 1)
    k.arch(x + 35 + i * 11, G - 28, 6, 15, i % 4 !== 1)
  }
  for (let j = 0; j < 12; j++) p.rect(x + 28 + j * 1.6, G - 57 - j, 40 - j * 3.2, 1, '#8b4b45')
  for (let j = 0; j < 12; j++) p.rect(x + 88 + j * 1.6, G - 57 - j, 40 - j * 3.2, 1, '#8b4b45')
  p.rect(x + 68, G - 78, 20, 24, s)
  k.arch(x + 75, G - 72, 6, 12)
  p.rect(x + 66, G - 80, 24, 2, cr)
  k.dome(x + 78, G - 81, 9, '#6fa59a', '#4d8079')
  k.tree(x + 14, G - 5, 20)
  k.tree(x + 146, G - 5, 24, '#5fae69', '#3c8351')
  k.palm(x + 176, G - 5, 48)
  // floral clock
  p.ell(x + 210, G - 14, 21, 11, '#3c8351')
  const pet = ['#ff6b8b', '#ffd34d', '#ffffff', '#b06be0']
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2
    p.rect(x + 210 + Math.cos(a) * 18, G - 14 + Math.sin(a) * 9, 2, 2, pet[i % 4])
  }
  for (let i = 0; i < 12; i++) p.set(x + 210 + Math.cos((i / 12) * 6.283) * 13, G - 14 + Math.sin((i / 12) * 6.283) * 6, '#fff7e6')
  p.line(x + 210, G - 14, x + 210, G - 19, '#fff7e6')
  p.line(x + 210, G - 14, x + 219, G - 12, '#fff7e6')
  // badminton court
  const bx = x + 262
  p.rect(bx - 24, G - 6, 74, 4, '#3f8f7f')
  p.rect(bx - 24, G - 6, 74, 1, '#e9fffb')
  p.rect(bx, G - 30, 2, 26, '#f4dcb8')
  p.rect(bx + 26, G - 30, 2, 26, '#f4dcb8')
  p.rect(bx + 2, G - 30, 24, 2, '#ffffff')
  for (let j = 0; j < 10; j++) for (let i = 0; i < 24; i++) if ((i + j) % 2) p.set(bx + 2 + i, G - 28 + j, '#fff7e6')
  k.tree(x + 330, G - 5, 26, '#e88aa6', '#c4607f')
  k.tree(x + 366, G - 5, 18)
}

function sursagar(p, k, x) {
  const G = GROUND
  // the lake
  p.rect(x, G - 34, 330, 34, '#5fb0bd')
  const R = seeded(9)
  for (let i = 0; i < 180; i++) p.rect(x + R() * 322, G - 33 + R() * 30, 3 + R() * 8, 1, R() > 0.5 ? '#8fd0d2' : '#4796a8')
  // houses on the far bank
  for (let i = 0; i < 330; i += 26) {
    const h = 10 + ((i * 7) % 17)
    p.rect(x + i, G - 34 - h, 24, h, ['#e7b79a', '#d99aa0', '#a9c4b8', '#e5c98f'][(i / 26) % 4 | 0])
    p.rect(x + i - 1, G - 35 - h, 26, 2, '#9a5a50')
    for (let q = 0; q < 3; q++) k.glass(x + i + 4 + q * 7, G - 30 - h, 3, 4, (i + q) % 3 !== 0)
  }
  // the golden statue in the middle of the water
  const c = x + 172
  const tone = p.grade
  if (k.lit) p.grade = null // floodlit after dark
  const g = '#f0b83a', g2 = '#c98a22', g3 = '#ffe08a'
  p.rect(c - 20, G - 25, 40, 9, '#d8c3b4')
  p.rect(c - 24, G - 18, 48, 4, '#b89e92')
  p.rect(c - 7, G - 62, 14, 38, g)
  p.rect(c + 3, G - 62, 4, 38, g2)
  p.rect(c - 9, G - 47, 18, 23, g)
  p.rect(c + 5, G - 47, 4, 23, g2)
  for (let j = 0; j < 5; j++) p.rect(c - 9, G - 45 + j * 5, 18, 1, g2)
  p.rect(c - 11, G - 74, 22, 13, g)
  p.rect(c + 6, G - 74, 5, 13, g2)
  p.line(c - 11, G - 72, c - 15, G - 56, g, 4)
  p.line(c + 8, G - 72, c + 13, G - 60, g2, 4)
  p.line(c + 13, G - 60, c + 11, G - 72, g, 3)
  p.ell(c, G - 81, 6, 7, g)
  p.rect(c + 2, G - 86, 4, 9, g2)
  p.ell(c, G - 88, 5, 4, g2)
  p.ell(c, G - 93, 2.5, 3, g2)
  p.rect(c - 4, G - 79, 2, 1, '#8a5a1a')
  p.rect(c + 1, G - 79, 2, 1, '#8a5a1a')
  p.line(c - 8, G - 73, c - 2, G - 68, g3)
  p.line(c + 7, G - 73, c + 1, G - 68, g3)
  p.rect(c - 17, G - 100, 2, 78, g2)
  p.rect(c - 21, G - 101, 10, 1, g2)
  ;[c - 21, c - 17, c - 12].forEach((tx) => p.rect(tx, G - 107, 2, 7, g2))
  p.grade = tone
  // boat and railing
  p.map(x + 60, G - 14, ['.....rrrr.......', '.....r..r.......', 'bb............bb', '.bbbbbbbbbbbbbb.', '..bbbbbbbbbbbb..'], { b: '#8a3a4e', r: '#ffb629' })
  for (let i = 0; i < 330; i += 14) p.rect(x + i, G - 9, 3, 9, '#e2c6a6')
  p.rect(x, G - 10, 330, 2, '#f4dcb8')
  p.rect(x, G - 5, 330, 1, '#d1ad8b')
}

/** Everything that never moves, one Pix per time of day. */
export function paintWorld(time) {
  const t = TIMES[time]
  const p = new Pix(WORLD_W, WORLD_H, grader(time))
  const k = { ...painter(p, t.lit), lit: t.lit }
  const G = GROUND

  // hedges and compound walls tie the landmarks together
  p.rect(0, G - 12, 440, 12, '#dfb890')
  p.rect(0, G - 13, 440, 2, '#f4dcb8')
  for (let i = 0; i < 440; i += 22) p.rect(i, G - 17, 4, 17, '#f0d3ab')
  banyan(p, k, 52)
  k.tree(150, G, 11)
  k.palm(186, G, 42)
  palace(p, k, 206)
  k.palm(432, G, 52)
  k.tree(458, G, 16)
  arts(p, k, 484)
  k.tree(694, G, 20, '#e88aa6', '#c4607f')
  k.palm(724, G, 40)
  station(p, k, 752)
  k.tree(1030, G, 18)
  k.tree(1062, G, 14, '#f0b63f', '#d1902a')
  mandvi(p, k, 1092)
  k.tree(1412, G, 18)
  river(p, k, 1444, 92)
  baug(p, k, 1560)
  k.palm(1944, G, 46)
  k.tree(1974, G, 15)
  sursagar(p, k, 1996)
  k.palm(2340, G, 54)
  ;[172, 442, 706, 1016, 1080, 1426, 1960, 2120, 2256].forEach(k.lamp)

  // promenade: footpath, kerb, road
  p.rect(0, G, WORLD_W, 21, '#e9c4b4')
  for (let i = 0; i < WORLD_W; i += 12) {
    p.rect(i, G, 1, 9, '#d3a697')
    p.rect(i + 6, G + 9, 1, 12, '#d3a697')
  }
  p.rect(0, G + 9, WORLD_W, 1, '#d3a697')
  p.rect(0, G, WORLD_W, 1, '#f7ddd0')
  for (let i = 0; i < WORLD_W; i += 10) p.rect(i, G + 21, 10, 3, (i / 10) % 2 ? '#fff4e6' : '#d9445f')
  p.rect(0, G + 24, WORLD_W, 10, '#6e5b6c')
  for (let i = 0; i < WORLD_W; i += 26) p.rect(i, G + 29, 13, 1, '#e8d8cf')
  return p
}

/** Far away: Pavagadh hill and the rooftops of the old city. */
export function paintFar(time) {
  const t = TIMES[time]
  const p = new Pix(1200, WORLD_H)
  const R = seeded(41)
  for (let x = 0; x < 1200; x++) {
    // Pavagadh: a stepped volcanic shoulder with a flat top
    const d = Math.abs((x % 620) - 330)
    const h = 22 + Math.max(0, 66 - d * 0.42) + (d < 34 ? 5 : 0) + Math.sin(x / 23) * 3 + Math.sin(x / 7)
    p.rect(x, GROUND - h, 1, h + 34, t.far)
  }
  for (let x = 0; x < 1200; ) {
    const w = 14 + R() * 22
    const h = 16 + R() * 22
    p.rect(x, GROUND - h, w, h + 34, t.mid)
    if (R() > 0.72) p.ell(x + w / 2, GROUND - h, w / 3, w / 2.6, t.mid)
    if (R() > 0.8) p.rect(x + w / 2, GROUND - h - 16, 3, 16, t.mid)
    if (t.lit) for (let i = 0; i < 4; i++) if (R() > 0.5) p.rect(x + 3 + R() * (w - 6), GROUND - h + 4 + R() * (h - 8), 2, 2, '#ffc966')
    x += w
  }
  return p
}

/** Small moving things. Each returns a Pix already graded for the time of day. */
export function paintExtras(time) {
  const grade = grader(time)
  const lit = TIMES[time].lit
  const mk = (w, h, fn) => {
    const p = new Pix(w, h, grade)
    fn(p)
    return p
  }
  const coach = (p, x, w, nose) => {
    p.rect(x, 3, w, 15, '#f7f3f0')
    p.rect(x, 12, w, 3, '#2a62b8')
    for (let i = 3; i < w - 6; i += 8) p.rect(x + i, 6, 5, 4, lit ? '#ffd76a' : '#33304a', lit)
    p.rect(x, 18, w, 2, '#4a3a50')
    for (let i = 4; i < w - 4; i += 9) p.rect(x + i, 19, 4, 2, '#241b2e')
    if (nose) for (let j = 0; j < 15; j++) p.rect(x - Math.min(14, j * 1.2), 3 + j, 15, 1, j > 8 && j < 12 ? '#2a62b8' : '#f7f3f0')
  }
  return {
    // Vande Bharat pulling into platform 1
    train: mk(260, 22, (p) => {
      coach(p, 16, 74, true)
      coach(p, 92, 82)
      coach(p, 176, 82)
      p.rect(8, 7, 7, 4, '#33304a')
    }),
    // Kamati Baug's joy train
    toy: mk(74, 18, (p) => {
      const c = ['#d9445f', '#ffb629', '#2a8f86']
      p.rect(0, 6, 16, 8, c[0])
      p.rect(9, 1, 8, 6, c[0])
      p.rect(11, 3, 4, 3, '#fff7e6')
      p.rect(2, 1, 3, 5, '#33304a')
      ;[21, 39, 57].forEach((x, i) => {
        p.rect(x, 7, 15, 7, c[(i + 1) % 3])
        p.rect(x, 1, 15, 2, c[(i + 2) % 3])
        p.rect(x, 3, 1, 4, '#fff7e6')
        p.rect(x + 14, 3, 1, 4, '#fff7e6')
        p.ell(x + 5, 6, 1.6, 1.6, '#c98a6a')
        p.ell(x + 10, 6, 1.6, 1.6, '#8a5a42')
      })
      for (let i = 2; i < 72; i += 6) p.rect(i, 14, 3, 3, '#33304a')
    }),
    rickshaw: mk(34, 28, (p) => {
      p.rect(8, 2, 20, 4, '#f7c52b')
      p.rect(6, 5, 24, 9, '#f7c52b')
      p.rect(4, 14, 27, 8, '#3c8351')
      p.rect(4, 14, 27, 1, '#f7c52b')
      p.rect(9, 6, 6, 8, lit ? '#ffd76a' : '#bfe3e6', lit)
      p.rect(18, 6, 9, 9, '#4a3a50')
      p.rect(1, 17, 5, 5, '#3c8351')
      p.rect(1, 17, 2, 2, '#ffe9a8', true)
      p.ell(6, 23, 3, 3, '#241b2e')
      p.ell(26, 23, 3, 3, '#241b2e')
      p.set(6, 23, '#b59a92').set(26, 23, '#b59a92')
    }),
    crocEyes: mk(34, 8, (p) => {
      p.rect(2, 5, 30, 2, '#3c6f45')
      p.rect(0, 5, 10, 2, '#5d9a58')
      p.rect(10, 3, 9, 3, '#5d9a58')
      p.rect(11, 1, 3, 3, '#5d9a58')
      p.rect(11, 2, 2, 1, '#ffd34d', true)
      for (let i = 20; i < 32; i += 3) p.rect(i, 4, 2, 1, '#3c6f45')
    }),
    kite: ['#ff5f7e', '#ffb629', '#6a4fb0', '#2a8f86'].map((c) =>
      mk(11, 20, (p) => {
        for (let j = 0; j < 11; j++) p.rect(5 - (5 - Math.abs(5 - j)), j, (5 - Math.abs(5 - j)) * 2 + 1, 1, j > 5 ? '#fff4e6' : c)
        p.rect(5, 0, 1, 11, '#7a4a3a')
        ;[12, 14, 16, 18].forEach((y, i) => p.rect(5 + (i % 2 ? 1 : -1), y, 2, 1, c))
      }),
    ),
    dancer: ['#ff4f79', '#ffb629', '#36c2a8', '#a06bf0'].map((c, n) =>
      [0, 1].map((f) =>
        mk(20, 28, (p) => {
          p.grade = null // festival lights: they stay bright at night
          const o = f ? 1 : -1
          for (let j = 0; j < 11; j++) p.rect(10 - 2 - j * 0.6, 14 + j, 5 + j * 1.2, 1, j === 9 ? '#fff0c2' : j === 6 ? '#7a2a43' : c, true)
          p.rect(8, 8, 5, 6, ['#7a2a43', '#c23a5c', '#7a2a43', '#ffb629'][n], true)
          p.ell(10, 5, 2.6, 3, '#c98a6a')
          p.ell(10, 3, 3, 2, '#1b1722')
          p.line(8, 9, 4, 5 + o, '#c98a6a')
          p.line(12, 9, 16, 5 - o, '#c98a6a')
          p.line(4, 5 + o, 2, 1 + o, '#ffe08a')
          p.line(16, 5 - o, 18, 1 - o, '#ffe08a')
          p.rect(8 + o, 25, 2, 2, '#c98a6a')
          p.rect(11 + o, 25, 2, 2, '#c98a6a')
        }),
      ),
    ),
    star: mk(9, 9, (p) => ((p.grade = null), p).map(0, 0, ['....k....', '...kwk...', 'kkkkwkkkk', 'kwwwwwwwk', '.kwwwwwk.', '.kwwwwwk.', 'kwwwkwwwk', 'kwwk.kwwk', 'kkk...kkk'], { k: '#7a2a43', w: '#ffe27a' })),
  }
}
