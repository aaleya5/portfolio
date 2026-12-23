// Shuttlecock flight: gravity plus drag that grows with the square of speed,
// which is why a smash dies so quickly.
export const COURT = { w: 260, h: 150, ground: 132, net: 130, netTop: 96, left: 12, right: 248 }
const G = 190
const DRAG = 0.0062
export function step(s, dt) {
  const v = Math.hypot(s.vx, s.vy)
  s.vx -= s.vx * v * DRAG * dt
  s.vy += (G - s.vy * v * DRAG) * dt
  s.x += s.vx * dt
  s.y += s.vy * dt
}
/** Flies a copy to the floor. Says where it lands and whether it met the net. */
export function fly(s, level = COURT.ground) {
  const c = { ...s }
  let net = false, t = 0
  while (t < 6 && !(c.y >= level && c.vy > 0)) {
    const x = c.x
    step(c, 1 / 90)
    t += 1 / 90
    if ((x - COURT.net) * (c.x - COURT.net) <= 0 && x !== c.x && c.y > COURT.netTop - 2) net = true
  }
  return { x: c.x, net, t }
}
const ANGLES = { smash: [-14, -6, 2, 10, 20, 35], clear: [52, 60, 68], lift: [66, 72, 78], drop: [30, 42, 54, 64] }
/** The launch that lands on `tx`, using the flattest angle that clears the net. */
export function aim(x, y, tx, kind) {
  const dir = Math.sign(tx - x) || 1
  let best = null
  for (const a of ANGLES[kind]) {
    const r = (a * Math.PI) / 180
    let lo = 20, hi = 1500
    for (let i = 0; i < 16; i++) {
      const v = (lo + hi) / 2
      const end = fly({ x, y, vx: Math.cos(r) * v * dir, vy: -Math.sin(r) * v })
      ;(end.x - tx) * dir < 0 ? (lo = v) : (hi = v)
    }
    const s = { x, y, vx: Math.cos(r) * hi * dir, vy: -Math.sin(r) * hi }
    const end = fly(s)
    best = s
    if (!end.net && Math.abs(end.x - tx) < 8) return s
  }
  return best
}
