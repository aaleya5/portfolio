import { useEffect, useRef, useState } from 'react'
import { COURT, aim, fly, step } from '../lib/shuttle.js'
import { assets, paintSky } from '../pixel/scene.js'
import { grader } from '../pixel/world.js'
import { aaleya, croc } from '../pixel/sprites.js'
import { put } from '../components/World.jsx'
import { useSite } from '../state.jsx'

const WIN = 7
const { w: W, h: H, ground: F, net: N, netTop: T } = COURT
const rnd = (a, b) => a + Math.random() * (b - a)

export default function Badminton() {
  const { time, look } = useSite()
  const cv = useRef(null)
  const act = useRef(() => {})
  const [score, setScore] = useState([0, 0])
  const [say, setSay] = useState('Your serve. Tap the court or press space.')
  const [again, setAgain] = useState(0)
  const [over, setOver] = useState(false)

  useEffect(() => {
    const ctx = cv.current.getContext('2d')
    const sky = paintSky(time, W, H)
    const city = assets(time).main
    const tint = grader(time)
    const girl = Object.fromEntries(
      Object.entries({ ready: { arm: 'up' }, a: { arm: 'up', step: 1 }, b: { arm: 'up', step: 3 }, swing: { arm: 'swing' } }).map(([k, o]) => [k, aaleya({ look, racket: true, ...o }).toCanvas()]),
    )
    const mug = [croc({ racket: true }), croc({ racket: true, step: 1 }), croc({ racket: true, swing: true, open: true })].map((c) => c.toCanvas())
    const s = { me: 206, him: 54, sh: null, by: null, serve: 'me', wait: 0, swing: 0, bite: 0, pts: [0, 0], rally: 0, end: false, plan: 54, miss: false, trail: [] }
    const keys = {}
    let raf, last = 0, seen = true

    const hit = (who, kind, tx) => {
      const from = who === 'me' ? [s.sh.x, s.sh.y] : [s.sh.x, s.sh.y]
      s.sh = aim(from[0], from[1], tx, kind)
      s.by = who
      s.rally++
      s.trail = []
      if (who === 'me') {
        s.plan = fly(s.sh, F - 34).x
        s.miss = Math.random() < (kind === 'smash' ? 0.34 : 0.1) + s.rally * 0.012
      }
    }
    const point = (who, why) => {
      s.pts[who === 'me' ? 0 : 1]++
      s.sh = null
      s.serve = who
      s.wait = 1.1
      s.rally = 0
      setScore([...s.pts])
      if (s.pts.some((p) => p >= WIN)) {
        s.end = true
        setOver(true)
        setSay(s.pts[0] >= WIN ? 'You win. Magru is back in the river, sulking.' : 'Magru wins this one. He’s insufferable about it.')
      } else setSay(`${why} ${who === 'me' ? 'Your serve.' : 'Magru serves.'}`)
    }
    act.current = () => {
      if (s.end || s.swing > 0.05) return
      s.swing = 0.3
      if (!s.sh) {
        if (s.serve === 'me' && s.wait <= 0) {
          s.sh = { x: s.me - 20, y: F - 34 }
          hit('me', 'clear', rnd(26, 80))
          setSay('Swing when it reaches you: high up for a smash, low for a lift.')
        }
        return
      }
      const high = F - s.sh.y
      if (s.by === 'him') s.swing = 0.75 // a mistimed swing takes a while to recover from
      if (s.by === 'him' && s.sh.x > N && Math.abs(s.sh.x - (s.me - 16)) < 26 && high > 4 && high < 72) {
        s.swing = 0.3
        const kind = high > 48 ? 'smash' : high > 26 ? 'clear' : 'lift'
        hit('me', kind, kind === 'smash' ? rnd(30, 100) : rnd(22, 95))
        if (kind === 'smash') setSay('Smash!')
        else if (s.rally > 7) setSay(`${s.rally} shots in this rally`)
      }
    }
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      if (!seen) return (last = now)
      const dt = Math.min(0.033, (now - last) / 1000 || 0)
      last = now
      s.wait -= dt
      s.swing -= dt
      s.bite -= dt
      // footwork: she drifts to the shuttle, arrow keys take over
      const push = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)
      let goal = 206
      if (s.sh && s.by === 'him') goal = Math.max(N + 26, Math.min(240, fly(s.sh, F - 40).x + 16))
      const was = s.me, hwas = s.him
      if (push) s.me += push * 125 * dt
      else if (Math.abs(goal - s.me) > 2) s.me += Math.sign(goal - s.me) * 92 * dt
      s.me = Math.max(N + 22, Math.min(242, s.me))
      const hg = s.sh && s.by === 'me' ? Math.max(18, Math.min(N - 24, s.plan - 14)) : 54
      if (Math.abs(hg - s.him) > 2) s.him += Math.sign(hg - s.him) * 74 * dt
      if (!s.end && !s.sh && s.serve === 'him' && s.wait <= 0) {
        s.sh = { x: s.him + 20, y: F - 34 }
        s.bite = 0.3
        hit('him', 'clear', rnd(180, 232))
      }
      if (s.sh) {
        const x0 = s.sh.x
        step(s.sh, dt / 2)
        step(s.sh, dt / 2)
        s.trail = [[s.sh.x, s.sh.y], ...s.trail].slice(0, 7)
        const { x, y } = s.sh
        if ((x0 - N) * (x - N) <= 0 && y > T) point(s.by === 'me' ? 'him' : 'me', 'Into the net.')
        else if (s.by === 'me' && !s.miss && x < N - 4 && s.sh.vy > 0 && F - y < 46 && F - y > 8 && Math.abs(x - (s.him + 16)) < 18) {
          s.bite = 0.3
          const r = Math.random()
          hit('him', r < 0.24 ? 'drop' : r < 0.8 ? 'clear' : 'lift', r < 0.24 ? rnd(158, 180) : rnd(178, 236))
        } else if (y >= F) {
          const inside = x >= COURT.left && x <= COURT.right
          if (x < N) point(s.by === 'me' && inside ? 'me' : s.by === 'me' ? 'him' : 'me', s.by === 'me' && !inside ? 'Just out.' : 'It lands! Your point.')
          else point(s.by === 'him' && inside ? 'him' : 'me', inside ? 'That one got past you.' : 'Out. Your point.')
        }
      }

      // ---- drawing
      ctx.drawImage(sky, 0, 0)
      ctx.drawImage(city, 1566, 200 - H - 16, W, H, 0, 0, W, H)
      ctx.fillStyle = tint('#3f8f7f')
      ctx.fillRect(0, F - 8, W, H - F + 8)
      ctx.fillStyle = tint('#357a6d')
      ctx.fillRect(0, F + 6, W, H)
      ctx.fillStyle = tint('#f2fffb')
      ctx.fillRect(COURT.left, F + 2, COURT.right - COURT.left, 1)
      ctx.fillRect(COURT.left, F - 7, COURT.right - COURT.left, 1)
      ;[COURT.left, 88, 172, COURT.right].forEach((x) => ctx.fillRect(x, F - 7, 1, 10))
      const walk = Math.floor(now / 110) % 2
      put(ctx, s.bite > 0 ? mug[2] : mug[Math.abs(s.him - hwas) > 0.1 ? walk : 0], Math.round(s.him) - 28, F - 45, true)
      ctx.fillStyle = tint('#f4dcb8')
      ctx.fillRect(N - 1, T, 2, F - T + 2)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(N - 3, T, 6, 2)
      for (let y = T + 2; y < T + 20; y++) ctx.fillRect(N - 2 + (y % 2) * 2, y, 2, 1)
      const g = s.swing > 0.05 ? girl.swing : Math.abs(s.me - was) > 0.1 ? girl[walk ? 'a' : 'b'] : girl.ready
      ctx.drawImage(g, Math.round(s.me) - 39, F - 56)
      if (s.sh) {
        s.trail.forEach(([x, y], i) => {
          ctx.fillStyle = i < 3 ? '#ffffff' : '#ffd34d'
          if (i % 2) ctx.fillRect(Math.round(x), Math.round(y), 1, 1)
        })
        const { x, y, vx, vy } = s.sh
        const v = Math.hypot(vx, vy) || 1
        ctx.fillStyle = '#1a1220'
        ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5)
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(Math.round(x - (vx / v) * 2) - 1, Math.round(y - (vy / v) * 2) - 1, 3, 3)
        ctx.fillStyle = '#ff5f7e'
        ctx.fillRect(Math.round(x + (vx / v) * 1.4), Math.round(y + (vy / v) * 1.4), 2, 2)
        if (y < -4) ctx.fillRect(Math.round(x) - 1, 2, 3, 3)
        ctx.fillStyle = 'rgba(20,10,30,.35)'
        ctx.fillRect(Math.round(x) - 2, F, 5, 1)
      }
    }
    raf = requestAnimationFrame(tick)
    const near = () => { const r = cv.current.getBoundingClientRect(); return r.top < innerHeight - 60 && r.bottom > 60 }
    const down = (e) => {
      if (!near() || (e.target !== document.body && !e.target.closest?.('.game'))) return
      if (e.target.tagName === 'BUTTON' || e.target.closest?.('[role=tablist]')) return
      if (e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) act.current()
      }
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault()
        keys[e.code] = true
      }
    }
    const up = (e) => (keys[e.code] = false)
    const io = new IntersectionObserver((es) => (seen = es.at(-1).isIntersecting))
    io.observe(cv.current)
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      removeEventListener('keydown', down)
      removeEventListener('keyup', up)
    }
  }, [time, look, again])

  // a new time of day or outfit restarts the match, so the board resets with it
  useEffect(() => {
    setScore([0, 0])
    setOver(false)
    setSay('Your serve. Tap the court or press space.')
  }, [time, look, again])
  return (
    <div className="court">
      <div className="board">
        <span>Magru <b>{score[1]}</b></span>
        <p role="status">{say}</p>
        <span><b>{score[0]}</b> Aaleya</span>
      </div>
      <canvas ref={cv} width={W} height={H} tabIndex="0" onPointerDown={() => act.current()} role="img" aria-label="Badminton court. Press space to swing, arrow keys to move." />
      <div className="row">
        <p className="soft">First to {WIN} against Magru, the Vishwamitri’s most competitive crocodile. My feet look after themselves; you time the swing. Arrow keys take over the footwork.</p>
        {over && <button className="btn small main" onClick={() => setAgain(again + 1)}>Play again</button>}
      </div>
    </div>
  )
}
