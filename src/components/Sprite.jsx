import { useEffect, useRef } from 'react'
/** Shows a Pix as a crisp canvas; `make` returns the Pix to draw. */
export default function Sprite({ make, scale = 4, deps = [], label, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const p = make()
    const c = ref.current
    c.width = p.w
    c.height = p.h
    c.getContext('2d').putImageData(new ImageData(p.data, p.w, p.h), 0, 0)
    c.style.width = p.w * scale + 'px'
  }, [scale, ...deps]) // eslint-disable-line
  return <canvas ref={ref} className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />
}
