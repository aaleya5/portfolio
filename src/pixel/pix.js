// A tiny pixel canvas. Pure JS so the same art renders in the browser and in
// Node (scripts/make-icons.mjs turns it into the favicon and share image).
const cache = new Map()
export function rgb(hex) {
  let v = cache.get(hex)
  if (!v) {
    v = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
    cache.set(hex, v)
  }
  return v
}

// 3x5 lettering for signs inside the world
const FONT = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111',
  9: '111101111001110', ' ': '000000000000000', '-': '000000111000000', '!': '010010010000010',
}

export class Pix {
  constructor(w, h, grade) {
    this.w = w
    this.h = h
    this.data = new Uint8ClampedArray(w * h * 4)
    this.ox = 0 // shifts everything drawn with set()
    this.grade = grade || null // maps a colour to its time-of-day version
  }
  set(x, y, c, raw) {
    x = (x + this.ox) | 0
    y |= 0
    if (!c || x < 0 || y < 0 || x >= this.w || y >= this.h) return this
    const v = rgb(!raw && this.grade ? this.grade(c) : c)
    const i = (y * this.w + x) * 4
    this.data[i] = v[0]
    this.data[i + 1] = v[1]
    this.data[i + 2] = v[2]
    this.data[i + 3] = 255
    return this
  }
  clear(x, y) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[(y * this.w + x) * 4 + 3] = 0
  }
  has(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h && this.data[(y * this.w + x) * 4 + 3] > 0
  }
  rect(x, y, w, h, c, raw) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) this.set(i, j, c, raw)
    return this
  }
  ell(cx, cy, rx, ry, c, clip) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const dx = (x - cx) / (rx + 0.2)
        const dy = (y - cy) / (ry + 0.2)
        if (dx * dx + dy * dy <= 1 && (!clip || clip(x, y))) this.set(x, y, c)
      }
    return this
  }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n)
      const y = Math.round(y0 + ((y1 - y0) * i) / n)
      for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) this.set(x + a, y + b, c)
    }
    return this
  }
  // rows of characters, one per pixel; '.' and ' ' are see-through
  map(x, y, rows, pal) {
    rows.forEach((r, j) => [...r].forEach((ch, i) => pal[ch] && this.set(x + i, y + j, pal[ch])))
    return this
  }
  text(x, y, s, c, raw) {
    ;[...s.toUpperCase()].forEach((ch, n) => {
      const g = FONT[ch]
      if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') this.set(x + n * 4 + (i % 3), y + ((i / 3) | 0), c, raw)
    })
    return this
  }
  // one-pixel outline around everything drawn so far
  outline(c) {
    const add = []
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (!this.has(x, y) && (this.has(x - 1, y) || this.has(x + 1, y) || this.has(x, y - 1) || this.has(x, y + 1))) add.push([x, y])
    add.forEach(([x, y]) => this.set(x - this.ox, y, c))
    return this
  }
  blit(src, dx, dy, flip) {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const i = (y * src.w + x) * 4
        if (!src.data[i + 3]) continue
        const X = dx + (flip ? src.w - 1 - x : x)
        const Y = dy + y
        if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue
        this.data.set(src.data.subarray(i, i + 4), (Y * this.w + X) * 4)
      }
    return this
  }
  toCanvas() {
    const c = document.createElement('canvas')
    c.width = this.w
    c.height = this.h
    c.getContext('2d').putImageData(new ImageData(this.data, this.w, this.h), 0, 0)
    return c
  }
}
