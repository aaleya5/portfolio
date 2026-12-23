// Draws the favicon, app icons and share image from the same sprites as the site.
import fs from 'node:fs'
import { Pix } from '../src/pixel/pix.js'
import { aaleya, portrait, cat } from '../src/pixel/sprites.js'
import { paintFar, paintWorld, TIMES } from '../src/pixel/world.js'
import { writePng } from './png.mjs'

// favicon: the face fills a 32px tile with notched corners
const face = portrait()
const icon = new Pix(40, 40)
icon.rect(2, 0, 36, 40, '#f6b02c').rect(0, 2, 40, 36, '#f6b02c')
for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) {
  if ((x < 2 || x > 37) && (y < 2 || y > 37)) continue
  const i = ((y + 3) * 44 + x + 2) * 4
  if (face.data[i + 3]) icon.data.set(face.data.subarray(i, i + 4), (y * 40 + x) * 4)
}
writePng('public/favicon.png', icon, 1)
writePng('public/icon-200.png', icon, 5)
const solid = new Pix(44, 44).blit(face, 0, 0)
writePng('public/apple-touch-icon.png', solid, 4)
writePng('public/icon-528.png', solid, 12)

const W = 400, H = 210, t = TIMES.evening
const p = new Pix(W, H)
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const f = (y / 165) * 4 + ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y % 4) * 4 + (x % 4)] / 16 - 0.5)
  p.set(x, y, t.sky[Math.max(0, Math.min(4, Math.round(f)))])
}
const crop = (src, sx) => {
  const q = new Pix(W, H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = ((y - 10) * src.w + x + sx) * 4
    if (y > 9 && src.data[i + 3]) q.data.set(src.data.subarray(i, i + 4), (y * W + x) * 4)
  }
  return q
}
p.blit(crop(paintFar('evening'), 60), 0, 0).blit(crop(paintWorld('evening'), 40), 0, 0)
p.blit(aaleya({}), 96, 194 - 57).blit(cat(1, true), 66, 194 - 17)
writePng('public/share.png', p, 3)

fs.writeFileSync('public/site.webmanifest', JSON.stringify({
  name: 'Aaleya Boxwala', short_name: 'Aaleya', start_url: '/', display: 'standalone', background_color: '#fbe4e6', theme_color: '#fbe4e6',
  icons: [{ src: '/icon-200.png', sizes: '200x200', type: 'image/png' }, { src: '/icon-528.png', sizes: '528x528', type: 'image/png' }],
}))
