import { useEffect, useMemo, useRef, useState } from 'react'
import { QUERIES, search } from '../lib/search.js'

export function SearchDemo() {
  const [q, setQ] = useState(QUERIES[0])
  const [w, setW] = useState(50)
  const res = useMemo(() => search(q, w / 100), [q, w])
  const hits = res.filter((r) => r.score > 0.02).length
  return (
    <div className="panel demo">
      <div className="row tight" role="group" aria-label="Try a query">
        {QUERIES.map((x) => (
          <button key={x} className={'btn small' + (x === q ? ' main' : '')} aria-pressed={x === q} onClick={() => setQ(x)}>{x}</button>
        ))}
      </div>
      <label className="blend">
        <span>Keywords</span>
        <input type="range" min="0" max="100" value={w} onChange={(e) => setW(+e.target.value)} aria-label="Blend between keyword and meaning search" aria-valuetext={`${100 - w}% keywords, ${w}% meaning`} />
        <span>Meaning</span>
      </label>
      <ol className="hits">
        {res.map((r, i) => (
          <li key={r.id} hidden={i > 3} style={{ transform: `translateY(${Math.min(i, 4) * 100}%)`, opacity: i > 3 ? 0 : r.score > 0.02 ? 1 : 0.35 }}>
            <span>{r.text}</span>
            <i className="bar" aria-hidden="true">
              <b style={{ width: r.kw * 100 + '%' }} />
              <b style={{ width: r.mean * 100 + '%' }} />
            </i>
          </li>
        )).sort((a, b) => a.key - b.key)}
      </ol>
      <p className="says" aria-live="polite">
        {hits === 0
          ? 'Nothing found. None of these words appear in any note. Slide towards meaning.'
          : `${hits} ${hits === 1 ? 'note matches' : 'notes match'}. The top one was found ${res[0].kw > res[0].mean ? 'mostly by its words' : 'mostly by its meaning'}.`}
      </p>
      <p className="fine">A small model over 8 notes. The keyword half is real BM25; SmartKeep itself uses sentence embeddings for the other half.</p>
    </div>
  )
}

const AREAS = ['Fatehgunj', 'Mandvi', 'Raopura', 'Alkapuri', 'Karelibaug']
const RECORDS = (() => {
  let s = 77
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 3000 }, (_, i) => ({ no: i + 1, year: 1950 + Math.floor(r() ** 0.7 * 76), area: Math.floor(r() * 5) }))
})()

export function RecordsDemo() {
  const [from, setFrom] = useState(1950)
  const [area, setArea] = useState(-1)
  const [cert, setCert] = useState(null)
  const ref = useRef(null)
  const found = useMemo(() => RECORDS.filter((r) => r.year >= from && (area < 0 || r.area === area)), [from, area])
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    const css = getComputedStyle(ref.current)
    const paint = () => {
      ctx.clearRect(0, 0, 300, 90)
      const on = new Set(found.map((r) => r.no))
      RECORDS.forEach((r, i) => {
        ctx.fillStyle = r.no === cert?.no ? css.getPropertyValue('--ink') : on.has(r.no) ? css.getPropertyValue('--pop') : css.getPropertyValue('--line')
        ctx.fillRect((i % 100) * 3, Math.floor(i / 100) * 3, 2, 2)
      })
    }
    paint()
    const mo = new MutationObserver(paint) // repaint when the time of day changes
    mo.observe(document.documentElement, { attributeFilter: ['data-time'] })
    return () => mo.disconnect()
  }, [found, cert])
  return (
    <div className="panel demo">
      <div className="filters">
        <label>
          <span>From year</span> <output>{from}</output>
          <input type="range" min="1950" max="2025" value={from} onChange={(e) => { setFrom(+e.target.value); setCert(null) }} />
        </label>
        <label>
          <span>Area</span>
          <select value={area} onChange={(e) => { setArea(+e.target.value); setCert(null) }}>
            <option value="-1">Any</option>
            {AREAS.map((a, i) => <option key={a} value={i}>{a}</option>)}
          </select>
        </label>
      </div>
      <canvas ref={ref} width="300" height="90" className="dots" role="img" aria-label={`${found.length} of 3,000 records match`} />
      <p className="says" aria-live="polite">{found.length.toLocaleString('en-IN')} of 3,000 records match.</p>
      {cert ? (
        <dl className="cert" aria-live="polite">
          <div><dt>Record</dt><dd>No. {String(cert.no).padStart(4, '0')}</dd></div>
          <div><dt>Year</dt><dd>{cert.year}</dd></div>
          <div><dt>Area</dt><dd>{AREAS[cert.area]}</dd></div>
          <div><dt>Certificate</dt><dd>Ready to print</dd></div>
        </dl>
      ) : null}
      <button className="btn small main" disabled={!found.length} onClick={() => setCert(found[Math.floor(Math.random() * found.length)])}>
        {cert ? 'Prepare another certificate' : 'Prepare a certificate'}
      </button>
      <p className="fine">Every record here is generated for this demo. None are from the organisation.</p>
    </div>
  )
}
