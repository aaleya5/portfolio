import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { DEFAULT_LOOK, LOOKS, portrait } from './pixel/sprites.js'

export const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem('aaleya:' + k)
      return v === null ? d : JSON.parse(v)
    } catch {
      return d
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('aaleya:' + k, typeof v === 'string' && k === 'time' ? v : JSON.stringify(v))
    } catch {
      /* private mode: nothing is remembered, everything still works */
    }
  },
}

const Ctx = createContext(null)
export const useSite = () => useContext(Ctx)
export const ORDER = ['morning', 'evening', 'night']

const validLook = (l) => Object.fromEntries(Object.keys(DEFAULT_LOOK).map((k) => [k, LOOKS[k][l?.[k]] ? l[k] : DEFAULT_LOOK[k]]))

export function Provider({ children }) {
  const [time, setTime] = useState(document.documentElement.dataset.time || 'morning')
  const [look, setLook] = useState(() => validLook(store.get('look', DEFAULT_LOOK)))
  const [stars, setStars] = useState(() => store.get('stars', []))
  const [moving, setMoving] = useState(() => store.get('moving', !matchMedia('(prefers-reduced-motion: reduce)').matches))

  useEffect(() => {
    document.documentElement.dataset.time = time
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()
  }, [time])
  useEffect(() => {
    document.documentElement.dataset.still = moving ? '' : 'yes'
    store.set('moving', moving)
  }, [moving])
  useEffect(() => {
    store.set('look', look)
    // the browser tab wears whatever she wears
    document.querySelector('link[rel=icon]').href = portrait(look).toCanvas().toDataURL()
  }, [look])
  useEffect(() => store.set('stars', stars), [stars])

  const value = useMemo(
    () => ({
      time, look, stars, moving, setLook, setMoving,
      setTime: (t) => {
        store.set('time', t)
        setTime(t)
      },
      collect: (id) => setStars((s) => (s.includes(id) ? s : [...s, id])),
    }),
    [time, look, stars, moving],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
