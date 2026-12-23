import { useState } from 'react'
import { DEFAULT_LOOK, LOOKS, aaleya, cat } from '../pixel/sprites.js'
import { PLACES } from '../pixel/world.js'
import { useSite } from '../state.jsx'
import Sprite from '../components/Sprite.jsx'
import { Pix } from '../pixel/pix.js'

const NAMES = { hotpink: 'hot pink' }
const POSES = [['Wave', { arm: 'wave0' }], ['Strut', { step: 1, arm: 'down' }], ['Serve', { arm: 'up', racket: true }]]
const BACK = { blush: '#8fcfd6', marigold: '#8a3a5e', teal: '#f6b73c', lilac: '#ffd9a0', ink: '#f08aa6' }
export default function Mirror() {
  const { look, setLook, stars } = useSite()
  const [pose, setPose] = useState(0)
  const gold = stars.length === PLACES.length
  const make = () => {
    const p = new Pix(84, 74)
    p.rect(0, 0, 84, 74, BACK[look.tee])
    for (let i = 0; i < 84; i++) for (let j = 0; j < 62; j++) if ((i + j) % 12 === 0 && (i - j + 120) % 12 === 0) p.set(i, j, '#ffffff')
    p.rect(0, 62, 84, 12, '#fff1e4')
    const s = aaleya({ look, ...POSES[pose][1] })
    return p.blit(s, pose === 2 ? 4 : 18, 9).blit(cat(1, true), 61, 50)
  }
  const save = () => {
    const src = make().toCanvas()
    const c = document.createElement('canvas')
    c.width = 1008
    c.height = 888
    const x = c.getContext('2d')
    x.imageSmoothingEnabled = false
    x.drawImage(src, 0, 0, 1008, 888)
    const a = document.createElement('a')
    a.href = c.toDataURL('image/png')
    a.download = 'aaleya-baddie.png'
    a.click()
  }
  const any = () => {
    const pick = (o, f = () => true) => { const k = Object.keys(o).filter(f); return k[Math.floor(Math.random() * k.length)] }
    setLook({ tee: pick(LOOKS.tee), shades: pick(LOOKS.shades, (k) => k !== 'gold' || gold), clip: pick(LOOKS.clip) })
  }
  const choice = (part, title) => (
    <fieldset>
      <legend>{title}</legend>
      <div className="row tight">
        {Object.entries(LOOKS[part]).map(([k, v]) => {
          const locked = k === 'gold' && !gold
          return (
            <button key={k} className={'btn small' + (look[part] === k ? ' main' : '')} aria-pressed={look[part] === k} disabled={locked} onClick={() => setLook({ ...look, [part]: k })}>
              {part !== 'clip' && <i className="swatch" style={{ background: Array.isArray(v) ? v[0] : v }} />}{NAMES[k] || k}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
  return (
    <div className="split">
      <div className="mirror"><Sprite make={make} scale={5} deps={[look, pose]} label={`Aaleya in a ${look.tee} tee, ${NAMES[look.shades] || look.shades} shades and a ${look.clip} clip`} /></div>
      <div>
        <h3>Baddie mirror</h3>
        <p>Restyle me. The look follows me round the whole site, right up to the browser tab.</p>
        {choice('shades', 'Shades')}
        {!gold && <p className="fine">Gold is for baddies who find all six stars in the city. You have {stars.length}.</p>}
        {choice('tee', 'Tee')}
        {choice('clip', 'Hair clips')}
        <fieldset>
          <legend>Pose</legend>
          <div className="row tight">{POSES.map(([n], i) => <button key={n} className={'btn small' + (pose === i ? ' main' : '')} aria-pressed={pose === i} onClick={() => setPose(i)}>{n}</button>)}</div>
        </fieldset>
        <div className="row">
          <button className="btn small" onClick={any}>Surprise me</button>
          <button className="btn small" onClick={() => setLook(DEFAULT_LOOK)}>Back to the classic</button>
          <button className="btn small" onClick={save}>Save picture</button>
        </div>
      </div>
    </div>
  )
}
