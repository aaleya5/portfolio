import { useEffect, useState } from 'react'

const go = new EventTarget()
export function navigate(to) {
  history.pushState(null, '', to)
  go.dispatchEvent(new Event('go'))
}
export function usePath() {
  const [path, set] = useState(location.pathname)
  useEffect(() => {
    const f = () => set(location.pathname)
    const jump = () => {
      f()
      const id = location.hash.slice(1)
      // wait for the new page to render before looking for the anchor
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const el = id && document.getElementById(id)
        if (el) el.scrollIntoView()
        else window.scrollTo(0, 0)
      }))
    }
    go.addEventListener('go', jump)
    addEventListener('popstate', f)
    if (location.hash) jump()
    return () => {
      go.removeEventListener('go', jump)
      removeEventListener('popstate', f)
    }
  }, [])
  return path.replace(/\/+$/, '') || '/'
}
export function Link({ to, ...rest }) {
  return (
    <a
      href={to}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
        e.preventDefault()
        navigate(to)
      }}
      {...rest}
    />
  )
}
