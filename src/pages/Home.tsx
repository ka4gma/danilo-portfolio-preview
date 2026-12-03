import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { Instagram, Logo } from '../components/pieces'
import { Records } from '../components/Records'
import { CoverWall } from '../components/CoverWall'
import { Zine } from '../components/Zine'
import { FOLDERS, IDENTITY_PIECES, REDESIGN_PIECES, RACK, STUDIES, WALL } from '../data'
import { useTitle } from '../hooks'

const PASTED = ['valhalla', 'riffs-de-resistencia', 'pohjasakka', 'metal-punk-madness-4'].map((slug) => WALL.find((spot) => spot.slug === slug)!.sheets[0].image)
const TILTS = ['-4deg', '3deg', '2deg', '-3deg']
const MERCH = ['garage-fuzz', 'guarda-florestal', 'imundo', 'rot-organic'].map((slug) => RACK.find((piece) => piece.slug === slug)!.views[0].image)

const place = (index: number, extra: Record<string, string> = {}) => ({ '--i': index, ...extra }) as CSSProperties

/** One full screen for a folder: its name, the way into it and a piece that moves when it arrives. */
function Screen({ id, tone, children }: { id: string; tone: 'red' | 'black' | 'green' | 'cream'; children: ReactNode }) {
  const folder = FOLDERS.find((item) => item.id === id)!
  const section = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.35 })
    observer.observe(section.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={section} id={id} className={`faixa faixa--${tone}${seen ? ' in' : ''}`} aria-labelledby={`${id}-title`}>
      <div>
        <h2 id={`${id}-title`}>{folder.name}</h2>
        <p className="faixa__en">{folder.en}</p>
        <Link to={`/pastas/${id}`} className="btn98">
          veja mais
        </Link>
      </div>
      <div className="faixa__art">{children}</div>
    </section>
  )
}

/** the folders that have a screen of their own on the Home */
const ON_HOME = ['albuns', 'redesign', 'cartazes', 'merch', 'estudos', 'identidade']
const STOPS = [...ON_HOME.map((id) => ({ id, name: FOLDERS.find((folder) => folder.id === id)!.name }))]

const show = (id: string, behavior: ScrollBehavior) => document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' })

/** Squares at the side: jump to a screen, and see which one is showing. */
function Dots() {
  const [current, setCurrent] = useState('albuns')

  useEffect(() => {
    // whichever screen crosses the middle of the window is the current one
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)), { rootMargin: '-50% 0px -49% 0px' })
    STOPS.forEach((stop) => observer.observe(document.getElementById(stop.id)!))
    return () => observer.disconnect()
  }, [])

  return (
    <nav className="dots" aria-label="Seções">
      {STOPS.map((stop) => (
        <button
          key={stop.id}
          type="button"
          aria-current={current === stop.id ? 'true' : undefined}
          onClick={() => show(stop.id, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')}
        >
          <span>{stop.name}</span>
          <i />
        </button>
      ))}
    </nav>
  )
}

export function Home() {
  useTitle('Home')
  const location = useLocation()
  const asked = (location.state as { section?: string } | null)?.section

  // closing a folder lands back on its screen
  useEffect(() => {
    if (asked) show(asked, 'instant')
  }, [asked, location.key])

  return (
    <div className="home grain">
      <section id="inicio" className="hero wrap">
        <div className="hero__name">
          <h1>
            <Logo />
          </h1>
          <div className="hero__info">
            <span className="hero__role">graphic designer</span>
            <span className="hero__place">São Paulo, Brazil — since 2023</span>
            <Instagram className="hero__handle handle-link" />
          </div>
          <nav className="hero__index" aria-label="Pastas">
            {ON_HOME.map((id) => (
              <button key={id} type="button" onClick={() => show(id, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')}>
                {FOLDERS.find((folder) => folder.id === id)!.name}
              </button>
            ))}
            <Link to="/about">sobre</Link>
          </nav>
        </div>
        <div id="albuns" className="hero__records">
          <Records />
        </div>
      </section>

      <Screen id="redesign" tone="black">
        <CoverWall pieces={REDESIGN_PIECES} label="Redesign de capas" />
      </Screen>

      <Screen id="cartazes" tone="green">
        <div className="paste-wall" aria-hidden="true">
          {PASTED.map((image, index) => (
            <span key={image.src} style={place(index, { '--tilt': TILTS[index] })}>
              <img {...image} sizes="(max-width: 899px) 40vw, 280px" alt="" loading="lazy" />
              <i className="tape tape--red" />
            </span>
          ))}
        </div>
      </Screen>

      <Screen id="merch" tone="cream">
        <div className="paste-wall" aria-hidden="true">
          {MERCH.map((image, index) => (
            <span key={image.src} style={place(index, { '--tilt': TILTS[(index + 2) % 4] })}>
              <img {...image} sizes="(max-width: 899px) 40vw, 280px" alt="" loading="lazy" />
              <i className="tape tape--red" />
            </span>
          ))}
        </div>
      </Screen>

      <Screen id="estudos" tone="red">
        <Zine items={STUDIES} />
      </Screen>

      <Screen id="identidade" tone="black">
        <CoverWall pieces={IDENTITY_PIECES} label="Identidade visual" columns={2} />
      </Screen>

      <Dots />
    </div>
  )
}
