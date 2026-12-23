import { GROUND, TIMES, WORLD_H, WORLD_W, paintExtras, paintFar, paintWorld, PLACES } from './world.js'
import { rgb } from './pix.js'

const painted = {}
/** Landmarks are painted once per time of day, then reused by every canvas. */
export function assets(time) {
  if (!painted[time]) {
    const x = paintExtras(time)
    const c = (p) => p.toCanvas()
    painted[time] = {
      main: c(paintWorld(time)), far: c(paintFar(time)),
      train: c(x.train), toy: c(x.toy), rickshaw: c(x.rickshaw), crocEyes: c(x.crocEyes), star: c(x.star),
      kite: x.kite.map(c), dancer: x.dancer.map((d) => d.map(c)),
    }
  }
  return painted[time]
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
export function paintSky(time, w, h) {
  const { sky } = TIMES[time]
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(w, h)
  const horizon = h - (WORLD_H - GROUND) - 14
  const cols = sky.map(rgb)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      // broad flat bands with a dithered seam between them
      const f = Math.min(1, y / horizon) * (cols.length - 1)
      const seam = (f - Math.floor(f) - 0.5) * 2.2 + 0.5
      const v = cols[Math.min(cols.length - 1, Math.floor(f) + (seam > BAYER[(y % 4) * 4 + (x % 4)] / 16 + 0.03 ? 1 : 0))]
      const i = (y * w + x) * 4
      img.data[i] = v[0]
      img.data[i + 1] = v[1]
      img.data[i + 2] = v[2]
      img.data[i + 3] = 255
    }
  ctx.putImageData(img, 0, 0)
  return c
}

const disc = (ctx, cx, cy, r, col) => {
  ctx.fillStyle = col
  for (let y = -r; y <= r; y++) {
    const w = Math.floor(Math.sqrt(r * r + r * 0.6 - y * y))
    ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1)
  }
}
const CLOUD = [[6, 0, 14], [2, 2, 24], [0, 4, 34], [5, 6, 26]]

export function drawSky(ctx, { time, w, h, t, cam, sky }) {
  ctx.drawImage(sky, 0, 0)
  const sx = Math.round(w * 0.8 - cam * 0.02)
  if (time === 'night') {
    for (let i = 0; i < 70; i++) {
      const x = (i * 137.5) % w, y = (i * i * 7.3) % (h * 0.6)
      if ((Math.sin(t * 1.4 + i * 2) > -0.75)) {
        ctx.fillStyle = i % 5 ? '#b7a5e8' : '#ffffff'
        ctx.fillRect(x | 0, y | 0, 1, 1)
        if (i % 14 === 0) ctx.fillRect((x | 0) - 1, y | 0, 3, 1), ctx.fillRect(x | 0, (y | 0) - 1, 1, 3)
      }
    }
    disc(ctx, sx, 34, 13, '#ffeec4')
    disc(ctx, sx - 6, 31, 11, '#130e33') // a bite out of it: crescent
  } else {
    disc(ctx, sx, time === 'evening' ? h - 112 : 34, time === 'evening' ? 19 : 12, time === 'evening' ? '#ffd98a' : '#fff3c9')
    ctx.fillStyle = time === 'evening' ? '#e88a8f' : '#f6fbfa'
    for (let i = 0; i < 4; i++) {
      const x = (((i * 149 + t * (1.5 + i * 0.4) - cam * 0.08) % (w + 60)) + w + 60) % (w + 60) - 40
      for (const [a, b, c] of CLOUD) ctx.fillRect((x + a) | 0, 14 + ((i * 29) % 58) + b, c, 2)
    }
  }
}

/** Draws the city with its left edge at `cam`. y0 is where world row 0 lands. */
export function drawCity(ctx, { time, w, t, cam, y0, moving, far = true, kites = true }) {
  const a = assets(time)
  const c = Math.round(cam)
  if (far) ctx.drawImage(a.far, -Math.round(cam * 0.22), y0)
  if (kites && time !== 'night')
    for (let i = 2; i < 14; i++) {
      // none over the palace lawn, where the name sits
      const wx = 90 + i * 172 + Math.sin(t * 0.7 + i * 2) * 7
      const x = Math.round(wx - cam)
      if (x < -20 || x > w + 20) continue
      const y = y0 + 20 + ((i * 37) % 44) + Math.round(Math.sin(t * 1.1 + i) * 4)
      ctx.fillStyle = time === 'evening' ? '#ffd9c0' : '#ffffff'
      for (let j = 0; j < 46; j += 2) ctx.fillRect(x + 5 + Math.round(j * 0.35 + (j * j) / 160), y + 11 + j, 1, 1)
      ctx.drawImage(a.kite[i % 4], x, y)
    }
  const sx = Math.max(0, c)
  ctx.drawImage(a.main, sx, 0, Math.min(w, WORLD_W - sx), WORLD_H, sx - c, y0, Math.min(w, WORLD_W - sx), WORLD_H)

  // the train eases into platform 1, waits, and leaves again
  const T = moving ? t % 26 : 9
  const pull = T < 6 ? (1 - T / 6) ** 2 : T < 17 ? 0 : Math.min(1, ((T - 17) / 6) ** 2)
  const L = 846 - c
  ctx.save()
  ctx.beginPath()
  ctx.rect(L, y0 + GROUND - 26, 184, 26)
  ctx.clip()
  ctx.drawImage(a.train, Math.round(L + (T < 17 ? 1 : -1) * pull * 270), y0 + GROUND - 23)
  ctx.restore()

  // joy train doing laps of the garden
  const lap = moving ? (t * 14) % 420 : 130
  ctx.save()
  ctx.beginPath()
  ctx.rect(1562 - c, y0 + GROUND - 20, 366, 20)
  ctx.clip()
  ctx.drawImage(a.toy, Math.round(1930 - lap - c), y0 + GROUND - 17)
  ctx.restore()

  const bob = Math.sin(t * 0.5)
  if (bob > -0.5) ctx.drawImage(a.crocEyes, Math.round(1462 + ((t * 2) % 40) - c), y0 + GROUND - 24 + (bob > -0.2 ? 0 : 1))

  if (time === 'night')
    [240, 262, 284, 2060, 2084, 2108, 2210, 2234].forEach((x, i) => {
      const f = Math.floor(t * 2.4 + i) % 2
      const sway = Math.round(Math.sin(t * 1.2 + i * 0.8) * 5)
      ctx.drawImage(a.dancer[i % 4][f], x + sway - c, y0 + GROUND - 24 - f)
    })
  if (moving) {
    const rx = WORLD_W + 200 - ((t * 38) % (WORLD_W + 400))
    ctx.drawImage(a.rickshaw, Math.round(rx - c), y0 + 172 - (Math.floor(t * 8) % 2))
  }
}

export const placeAt = (x) => PLACES.find((p) => x >= p.from && x < p.to) || PLACES[0]
