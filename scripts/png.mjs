import zlib from 'node:zlib'
import fs from 'node:fs'
const T = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0 })
const crc = (b) => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0 }
const chunk = (t, d) => { const h = Buffer.alloc(4); h.writeUInt32BE(d.length); const b = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(b)); return Buffer.concat([h, b, c]) }
export function encode(p, s = 1) {
  const W = p.w * s, H = p.h * s, raw = Buffer.alloc((W * 4 + 1) * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (((y / s) | 0) * p.w + ((x / s) | 0)) * 4, o = y * (W * 4 + 1) + 1 + x * 4
    for (let k = 0; k < 4; k++) raw[o + k] = p.data[i + k]
  }
  const h = Buffer.alloc(13); h.writeUInt32BE(W, 0); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 6
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])
}
export const writePng = (f, p, s) => fs.writeFileSync(f, encode(p, s))
