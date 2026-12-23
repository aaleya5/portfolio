import { useEffect, useMemo, useRef, useState } from 'react'
import { assets, drawCity, drawSky, paintSky, placeAt } from '../pixel/scene.js'
import { FEET, PLACES, WORLD_H, WORLD_W } from '../pixel/world.js'
import { aaleya, cat, SPRITE_H, SPRITE_W } from '../pixel/sprites.js'
import { useSite } from '../state.jsx'
import { me } from '../content.js'

const START = 200
const HELLO = {
  home: 'Kem cho! I’m Aaleya. Walk me round Baroda?',
  about: 'The Arts Faculty dome. Worth the walk on its own.',
  experience: 'Platform 1. My experience has stopped here twice.',
  projects: 'The old city bazaar. My projects have stalls here.',
  play: 'Wordle in the shade, badminton after five.',
  contact: 'Best place in the city to have a think. Or a chat.',
}

export default function World() {
  const { time, look, stars, collect, moving } = useSite()
  const wrap = useRef(null)
  const canvas = useRef(null)
  const bubble = useRef(null)
  const text = useRef(null)
  const p = useRef({ x: START, y: 0, vy: 0, vx: 0, dir: -1, goal: null, leap: null, cam: 0, cam0: null, catX: START + 34, walked: false })
  const keys = useRef({})
  const live = useRef({})
  const [here, setHere] = useState('home')
  const [greeting, setGreeting] = useState(true)
  live.current = { stars, collect, time, moving }

  const frames = useMemo(() => {
    const f = (o) => aaleya({ look, ...o }).toCanvas()
    return { wave: [f({ arm: 'wave0' }), f({ arm: 'wave1' })], walk: [0, 1, 2, 3].map((step) => f({ step, arm: 'down' })), jump: f({ step: 0, arm: 'up' }) }
  }, [look])
  const cats = useMemo(() => ({ walk: [cat(0), cat(1)].map((c) => c.toCanvas()), sit: [cat(0, true), cat(1, true)].map((c) => c.toCanvas()) }), [])
  const framesRef = useRef(frames)
  framesRef.current = frames

  const walkTo = (x) => {
    p.current.goal = Math.max(24, Math.min(WORLD_W - 24, x))
  }

  useEffect(() => {
    const cv = canvas.current
    const ctx = cv.getContext('2d')
    let w, h, scale, sky, skyFor, raf, last = 0, seen = true, shown = ''
    const fit = () => {
      const W = wrap.current.clientWidth
      const H = wrap.current.clientHeight
      scale = Math.max(2, Math.min(Math.round(H / 205), Math.max(2, Math.floor(W / 170))))
      w = Math.ceil(W / scale)
      h = Math.ceil(H / scale)
      cv.width = w
      cv.height = h
      cv.style.width = w * scale + 'px'
      cv.style.height = h * scale + 'px'
      sky = null
      const s = p.current
      s.cam0 = null
      last = 0
    }
    const ro = new ResizeObserver(fit)
    ro.observe(wrap.current)
    fit()
    const io = new IntersectionObserver((es) => (seen = es.at(-1).isIntersecting))
    io.observe(wrap.current)

    const camFor = (x) => Math.max(0, Math.min(WORLD_W - w, x - w * 0.46))
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      if (!seen || now - last < 22) return
      const dt = Math.min(0.05, (now - last) / 1000 || 0.02)
      last = now
      const s = p.current
      const { time, moving, stars, collect } = live.current
      const t = moving ? now / 1000 : 12

      // ---- walking
      let push = (keys.current.ArrowRight || keys.current.KeyD ? 1 : 0) - (keys.current.ArrowLeft || keys.current.KeyA ? 1 : 0)
      if (push) s.goal = null
      let top = 105
      if (s.goal !== null) {
        const gap = s.goal - s.x
        if (Math.abs(gap) < 3) {
          s.goal = null
          if (s.leap) {
            s.leap = null
            if (!s.y) s.vy = 215
          }
        } else {
          push = Math.sign(gap)
          top = Math.max(105, Math.min(420, Math.abs(gap) * 1.3))
        }
      }
      s.vx += (push * top - s.vx) * Math.min(1, dt * 12)
      if (Math.abs(s.vx) < 3) s.vx = 0
      s.x = Math.max(24, Math.min(WORLD_W - 24, s.x + s.vx * dt))
      if (push) {
        s.dir = push
        if (!s.walked) {
          s.walked = true
          setGreeting(false)
        }
      }
      if (s.vy || s.y) {
        s.y += s.vy * dt
        s.vy -= 560 * dt
        if (s.y <= 0) s.y = s.vy = 0
      }
      const lead = s.x - s.dir * 38
      if (Math.abs(lead - s.catX) > 4) s.catX += Math.sign(lead - s.catX) * Math.min(Math.abs(lead - s.catX), Math.max(60, Math.abs(s.vx)) * dt)
      const want = camFor(s.x)
      if (s.cam0 === null) {
        s.cam0 = camFor(START)
        s.cam = want
      }
      s.cam += (want - s.cam) * Math.min(1, dt * 6)

      // ---- drawing
      if (!sky || skyFor !== time) {
        sky = paintSky(time, w, h)
        skyFor = time
      }
      const y0 = h - WORLD_H
      const cam = Math.round(s.cam)
      drawSky(ctx, { time, w, h, t, cam, sky })
      drawCity(ctx, { time, w, t, cam, y0, moving })
      const a = assets(time)
      for (const pl of PLACES) {
        if (stars.includes(pl.id)) continue
        const [sx, sy] = pl.star
        const by = sy + Math.round(Math.sin(t * 2.4 + sx) * 2)
        ctx.drawImage(a.star, sx - 4 - cam, y0 + by)
        const headY = FEET - 56 - s.y
        if (Math.abs(sx - s.x) < 20 && headY < by + 9) collect(pl.id)
      }
      const catMoving = Math.abs(lead - s.catX) > 4
      const ci = catMoving ? cats.walk[Math.floor(now / 110) % 2] : cats.sit[Math.floor(t * 1.5) % 2]
      put(ctx, ci, Math.round(s.catX - cam) - 12, y0 + FEET - 16, lead > s.catX && catMoving ? true : !catMoving && s.x > s.catX)
      ctx.fillStyle = time === 'night' ? '#3d2f6b' : 'rgba(70,30,60,.28)'
      const sh = Math.round(13 - s.y / 8)
      ctx.fillRect(Math.round(s.x - cam) - sh, y0 + FEET, sh * 2, 2)
      const f = framesRef.current
      const img = s.y > 2 ? f.jump : Math.abs(s.vx) > 12 ? f.walk[Math.floor(now / (Math.abs(s.vx) > 180 ? 70 : 120)) % 4] : f.wave[Math.floor(t * 2.2) % 2]
      put(ctx, img, Math.round(s.x - cam) - SPRITE_W / 2, Math.round(y0 + FEET - SPRITE_H + 2 - s.y), s.dir > 0)

      // ---- html that lives in the world
      const id = placeAt(s.x).id
      if (id !== shown) {
        shown = id
        setHere(id)
      }
      const b = bubble.current
      if (b) {
        const half = b.offsetWidth / 2 + 10
        const bx = Math.max(half, Math.min(w * scale - half, (s.x - cam) * scale))
        b.style.transform = `translate(${Math.round(bx - b.offsetWidth / 2)}px, ${Math.round((y0 + FEET - SPRITE_H - 4 - s.y) * scale - b.offsetHeight)}px)`
        b.style.setProperty('--tail', `${Math.round((s.x - cam) * scale - bx + b.offsetWidth / 2)}px`)
      }
      const off = (s.cam0 - s.cam) * scale
      text.current.style.transform = Math.abs(off) > 1 ? `translateX(${Math.round(off)}px)` : ''
      text.current.style.visibility = -off > text.current.offsetLeft + text.current.offsetWidth ? 'hidden' : ''
    }
    raf = requestAnimationFrame(tick)

    const inHero = () => scrollY < wrap.current.offsetHeight * 0.55
    const down = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !inHero() || e.target.closest?.('input,textarea,select,[data-keys]')) return
      if (['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        keys.current[e.code] = true
        e.preventDefault()
      }
      if (['ArrowUp', 'KeyW'].includes(e.code)) {
        e.preventDefault()
        if (!p.current.y) p.current.vy = 215
      }
      if (e.code === 'Enter' && (e.target === document.body || e.target === document.documentElement)) open(placeAt(p.current.x).id)
    }
    const up = (e) => (keys.current[e.code] = false)
    const drop = () => (keys.current = {})
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    addEventListener('blur', drop)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      removeEventListener('keydown', down)
      removeEventListener('keyup', up)
      removeEventListener('blur', drop)
    }
  }, [cats])

  const open = (id) => id !== 'home' && document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  const tap = (e) => {
    const r = canvas.current.getBoundingClientRect()
    const x = p.current.cam + ((e.clientX - r.left) / r.width) * canvas.current.width
    const star = PLACES.find((q) => !stars.includes(q.id) && Math.abs(q.star[0] - x) < 14)
    p.current.leap = star ? true : null
    walkTo(star ? star.star[0] : x)
  }
  const place = PLACES.find((q) => q.id === here)

  return (
    <section className="hero" id="home" aria-label="Introduction">
      <div className="world" ref={wrap}>
        <canvas ref={canvas} onClick={tap} role="img" aria-label="A pixel-art street through Vadodara, from Laxmi Vilas Palace to Sursagar lake, with Aaleya and a black cat walking along it." />
        <div className="hero-text" ref={text}>
          <h1>
            Aaleya
            <br />
            Boxwala
          </h1>
          <p>{me.intro}</p>
          <div className="row">
            <a className="btn main" href={me.resume} target="_blank" rel="noreferrer">Read my résumé</a>
            <a className="btn" href="#contact">Get in touch</a>
          </div>
        </div>
        <div className="bubble" ref={bubble}>
          <p>{HELLO[here]}</p>
          {here !== 'home' && <button className="btn small main" onClick={() => open(here)}>{place.leads}</button>}
          {here === 'home' && greeting && <span className="hint">Arrow keys, or tap where to go</span>}
        </div>
      </div>
      <nav className="stops" aria-label="Walk to a landmark">
        {PLACES.map((q) => (
          <button key={q.id} aria-current={here === q.id ? 'location' : undefined} onClick={() => walkTo(q.id === 'home' ? START : q.x)}>
            <span>{q.short}</span>
            <small>{q.leads}</small>
          </button>
        ))}
        <p className="tally" title="Jump with the up arrow, or tap a star">
          <Star /> {stars.length} of {PLACES.length}
          <span className="sr"> stars found</span>
        </p>
      </nav>
    </section>
  )
}

export function put(ctx, img, x, y, flip) {
  if (!flip) return ctx.drawImage(img, x, y)
  ctx.save()
  ctx.translate(x + img.width, y)
  ctx.scale(-1, 1)
  ctx.drawImage(img, 0, 0)
  ctx.restore()
}

export const Star = () => (
  <svg viewBox="0 0 9 9" width="18" height="18" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="currentColor" d="M4 0h1v2h1v1h3v1H8v1H7v2h1v2H6V8H5V7H4v1H3v1H1V7h1V5H1V4H0V3h3V2h1z" />
  </svg>
)
