import { useEffect, useRef } from 'react'
import { drawCity } from '../pixel/scene.js'
import { GROUND, PLACES, WORLD_W } from '../pixel/world.js'
import { useSite } from '../state.jsx'

// how much of the world is above the pavement at each landmark
const TOP = { home: 18, about: 54, experience: 58, projects: 30, play: 60, contact: 54 }

/** The landmark that introduces a section, drawn straight onto the page. */
export default function Strip({ place }) {
  const { time, moving } = useSite()
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const box = cv.parentElement
    const ctx = cv.getContext('2d')
    const at = PLACES.find((p) => p.id === place)
    const mid = place === 'contact' ? 2165 : place === 'projects' ? 1242 : place === 'about' ? 579 : place === 'play' ? 1700 : at.x + 20
    let raf, last = 0, w, h, seen = false
    const fit = () => {
      const scale = box.clientWidth < 700 ? 2 : 3
      w = Math.ceil(box.clientWidth / scale)
      h = GROUND + 9 - TOP[place]
      cv.width = w
      cv.height = h
      cv.style.width = w * scale + 'px'
      cv.style.height = h * scale + 'px'
      draw(performance.now())
    }
    const draw = (now) => {
      ctx.clearRect(0, 0, w, h)
      const r = box.getBoundingClientRect()
      const drift = moving ? (r.top / innerHeight) * 26 : 0
      drawCity(ctx, { time, w, t: moving ? now / 1000 : 12, cam: Math.max(0, Math.min(WORLD_W - w, mid - w / 2 - drift)), y0: -TOP[place], moving, far: false, kites: false })
    }
    const tick = (now) => {
      if (!seen) return (raf = 0)
      raf = requestAnimationFrame(tick)
      if (now - last < 45) return
      last = now
      draw(now)
    }
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    fit()
    const io = new IntersectionObserver((es) => {
      seen = es.at(-1).isIntersecting
      if (seen && moving && !raf) raf = requestAnimationFrame(tick)
    })
    io.observe(box)
    return () => {
      seen = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [place, time, moving])
  return (
    <div className="strip" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}
