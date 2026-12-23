import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, usePath } from './router.jsx'
import { ORDER, store, useSite } from './state.jsx'
import { TIMES } from './pixel/world.js'
import { cat, portrait } from './pixel/sprites.js'
import { about, awards, experience, me, projects, skills } from './content.js'
import World from './components/World.jsx'
import Strip from './components/Strip.jsx'
import Sprite from './components/Sprite.jsx'
import { RecordsDemo, SearchDemo } from './components/Demos.jsx'

const Play = lazy(() => import('./games/Play.jsx'))
const Sample = () => <span className="tag">Sample</span>
const Out = (p) => <a target="_blank" rel="noreferrer" {...p} />

export default function App() {
  const path = usePath()
  const slug = path.startsWith('/projects/') && path.slice(10)
  const project = slug && projects.find((p) => p.slug === slug)
  const page = path === '/' ? <Home /> : path === '/projects' ? <Projects /> : project ? <Project key={slug} p={project} /> : <Lost />
  useEffect(() => {
    document.title = path === '/' ? 'Aaleya Boxwala, full-stack developer in Vadodara' : `${project ? project.name : path === '/projects' ? 'Projects' : 'Page not found'} | ${me.name}`
  }, [path])
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">{page}</main>
      <Contact />
    </>
  )
}

function Header() {
  const { time, setTime, look, moving, setMoving } = useSite()
  const next = ORDER[(ORDER.indexOf(time) + 1) % 3]
  return (
    <header className="top">
      <Link to="/" className="brand">
        <Sprite make={() => portrait(look)} scale={1} deps={[look]} />
        <span>Aaleya</span>
      </Link>
      <nav aria-label="Main">
        <Link to="/projects">Projects</Link>
        <Link to="/#play">Play</Link>
        <Out href={me.resume}>Résumé</Out>
        <a href="#contact">Contact</a>
      </nav>
      <button className="icon" onClick={() => setTime(next)} title={`Change to ${TIMES[next].label.toLowerCase()}`}>
        <TimeIcon time={time} />
        <span>{TIMES[time].label}</span>
        <span className="sr">. Change to {TIMES[next].label}</span>
      </button>
      <button className="icon" onClick={() => setMoving(!moving)} aria-pressed={!moving} title={moving ? 'Pause background motion' : 'Resume background motion'}>
        <svg viewBox="0 0 9 9" width="18" height="18" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="currentColor" d={moving ? 'M1 1h2v7H1zM6 1h2v7H6z' : 'M2 0h1v1h1v1h1v1h1v1h1v1H6v1H5v1H4v1H3v1H2z'} />
        </svg>
        <span className="sr">Pause background motion</span>
      </button>
    </header>
  )
}
const TimeIcon = ({ time }) => (
  <svg viewBox="0 0 11 11" width="22" height="22" shapeRendering="crispEdges" aria-hidden="true">
    <path
      fill="currentColor"
      d={{
        morning: 'M4 3h3v1h1v3H7v1H4V7H3V4h1zM5 0h1v2H5zM5 9h1v2H5zM0 5h2v1H0zM9 5h2v1H9zM1 1h1v1H1zM9 1h1v1H9zM1 9h1v1H1zM9 9h1v1H9z',
        evening: 'M4 3h3v1h1v3H3V4h1zM5 0h1v2H5zM0 5h2v1H0zM9 5h2v1H9zM1 1h1v1H1zM9 1h1v1H9zM0 8h11v1H0zM2 10h7v1H2z',
        night: 'M4 0h3v1H6v1H5v4h1v1h1v1h3v1H9v1H8v1H4v-1H3V9H2V8H1V4h1V3h1V1h1z',
      }[time]}
    />
  </svg>
)

function Home() {
  return (
    <>
      <World />
      <About />
      <Experience />
      <Selected />
      <More />
      <Strip place="play" />
      <section id="play" className="wrap">
        <h2>Play in Kamati Baug</h2>
        <p className="lede">The puzzles I do before I check my email, a badminton court, and a mirror. Everything here works, so take your time.</p>
        <Suspense fallback={<p className="panel">Opening the garden gate…</p>}>
          <Play />
        </Suspense>
      </section>
    </>
  )
}

function About() {
  const { look } = useSite()
  const e = about.education
  return (
    <>
      <Strip place="about" />
      <section id="about" className="wrap about">
        <div className="who">
          <div className="frame"><Sprite make={() => portrait(look)} scale={5} deps={[look]} label="Pixel portrait of Aaleya in braids and big sunglasses" /></div>
          <div>
            <h2>About me</h2>
            {about.text.map((t) => <p key={t}>{t}</p>)}
          </div>
        </div>
        <div className="cols">
          <div>
            <h3>Education</h3>
            <p><b>{e.school}</b><br />{e.degree}<br /><span className="soft">{e.when}, {e.where}</span></p>
            <p className="soft">{e.courses}</p>
            <h3>Hackathons and certificates</h3>
            <ul className="plain">
              {awards.map((a) => <li key={a.event}><b>{a.result}</b>, {a.event} <span className="soft">({a.year})</span></li>)}
            </ul>
          </div>
          <div>
            <h3>What I work with</h3>
            <dl className="skills">
              {skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </div>
        </div>
      </section>
    </>
  )
}

function Experience() {
  return (
    <>
      <Strip place="experience" />
      <section id="experience" className="wrap">
        <h2>Experience</h2>
        <div className="line">
          <div className="engine" aria-hidden="true">
            <svg viewBox="0 0 13 20" shapeRendering="crispEdges">
              <path fill="var(--ink)" d="M2 0h9v1h1v16h-1v1H2v-1H1V1h1z" />
              <path fill="#f7f3f0" d="M2 1h9v16H2z" /><path fill="#2a62b8" d="M2 9h9v2H2zM3 17h7v1H3z" />
              <path fill="#33304a" d="M4 12h5v3H4z" /><path fill="#ffd76a" d="M3 16h2v1H3zM8 16h2v1H8z" />
            </svg>
          </div>
          <ol>
            {experience.map((x) => (
              <li key={x.company}>
                <div className="soft when"><span>{x.when}</span><span>{x.where}</span></div>
                <div>
                  <h3>{x.company} {x.sample && <Sample />}</h3>
                  <p><b>{x.role}</b></p>
                  <ul>{x.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  {x.more && <Link to={'/projects/' + x.more}>More about the {projects.find((p) => p.slug === x.more).name}</Link>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}

function Selected() {
  return (
    <>
      <Strip place="projects" />
      <section id="projects" className="wrap">
        <h2>Selected projects</h2>
        {projects.filter((p) => p.demo).map((p) => (
          <article key={p.slug} className="feature">
            <div>
              <h3 className="big">{p.name}</h3>
              <p>{p.lead}</p>
              <p className="soft">{p.hook}</p>
              <p className="row"><Link to={'/projects/' + p.slug}>More about {p.name}</Link><Out href={p.code}>See the code</Out></p>
            </div>
            {p.demo === 'search' ? <SearchDemo /> : <RecordsDemo />}
          </article>
        ))}
      </section>
    </>
  )
}

const Stall = ({ p, i }) => (
  <Link to={'/projects/' + p.slug} className={'stall c' + (i % 4)}>
    <span className="awning" aria-hidden="true" />
    <span className="stall-in">
      <strong>{p.name} {p.sample && <Sample />}</strong>
      <span>{p.summary}</span>
      <small>{p.stack.slice(0, 3).join(', ')}</small>
    </span>
  </Link>
)
function More() {
  return (
    <section className="wrap more">
      <h2>More projects</h2>
      <div className="stalls">{projects.filter((p) => !p.demo).map((p, i) => <Stall key={p.slug} p={p} i={i} />)}</div>
      <Link className="btn" to="/projects">See all {projects.length} projects</Link>
    </section>
  )
}

function Projects() {
  const [tech, setTech] = useState('All')
  const all = [...new Set(projects.flatMap((p) => p.stack))].sort()
  const list = projects.filter((p) => tech === 'All' || p.stack.includes(tech))
  return (
    <>
      <Strip place="projects" />
      <section className="wrap">
        <h1 className="h2">Projects</h1>
        <p className="lede">Search engines, record systems and automation. Pick a tool to see where I’ve used it.</p>
        <div className="row tight" role="group" aria-label="Filter by technology">
          {['All', ...all].map((t) => <button key={t} className={'btn small' + (t === tech ? ' main' : '')} aria-pressed={t === tech} onClick={() => setTech(t)}>{t}</button>)}
        </div>
        <p className="soft" aria-live="polite">{list.length} {list.length === 1 ? 'project' : 'projects'}</p>
        <div className="stalls">{list.map((p) => <Stall key={p.slug} p={p} i={projects.indexOf(p)} />)}</div>
      </section>
    </>
  )
}

function Project({ p }) {
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  return (
    <section className="wrap detail">
      <p><Link to="/projects">All projects</Link></p>
      <h1>{p.name} {p.sample && <Sample />}</h1>
      <p className="lede">{p.summary}.</p>
      {p.app && <Out className="btn main" href={p.app}>Open the app</Out>}
      <div className="cols">
        <div>
          <p>{p.long}</p>
          <h2 className="h3">What it does</h2>
          <ul>{p.does.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
        <dl className="skills">
          <div><dt>Status</dt><dd>{p.status}</dd></div>
          <div><dt>Code</dt><dd>{p.code ? <Out href={p.code}>{p.code.replace('https://', '')}</Out> : 'Not public'}</dd></div>
          <div><dt>Built with</dt><dd>{p.stack.join(', ')}</dd></div>
        </dl>
      </div>
      {p.demo && <div className="solo">{p.demo === 'search' ? <SearchDemo /> : <RecordsDemo />}</div>}
      <p className="next">Next project<br /><Link to={'/projects/' + next.slug}>{next.name}</Link></p>
    </section>
  )
}

function Lost() {
  return (
    <section className="wrap detail">
      <Sprite make={() => cat(0, true)} scale={6} label="A black cat, sitting" />
      <h1>Wrong platform</h1>
      <p className="lede">No page stops at this address. The cat doesn’t know either.</p>
      <Link className="btn main" to="/">Back to the palace</Link>
    </section>
  )
}

function Contact() {
  const [copied, setCopied] = useState('')
  const [trip] = useState(() => {
    let n = store.get('trips', 0)
    try {
      if (!sessionStorage.getItem('aaleya:here')) {
        store.set('trips', ++n)
        sessionStorage.setItem('aaleya:here', '1')
      }
    } catch { /* storage is off */ }
    return Math.max(1, n)
  })
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(me.email)
      setCopied('Email copied')
    } catch {
      setCopied('Couldn’t copy. Select the address instead.')
    }
    setTimeout(() => setCopied(''), 2500)
  }
  return (
    <>
      <Strip place="contact" />
      <footer id="contact" className="wrap contact">
        <h2>Get in touch</h2>
        <p className="lede">Got a project, a role or a really hard sudoku? Send it over.</p>
        <p className="row mail">
          <a href={'mailto:' + me.email}>{me.email}</a>
          <button className="btn small" onClick={copy}>Copy email</button>
          <span role="status">{copied}</span>
        </p>
        <p className="row">
          <Out href={me.linkedin}>LinkedIn</Out>
          <Out href={me.github}>GitHub</Out>
          <Out href={me.resume}>Résumé (PDF)</Out>
          <a href={me.phoneHref}>{me.phone}</a>
        </p>
        <p className="soft end">
          <span>© 2026 {me.name}</span>
          <span>{trip === 1 ? 'This is your first trip to pixel Baroda' : `This is trip number ${trip} to pixel Baroda for you`}</span>
        </p>
      </footer>
    </>
  )
}
