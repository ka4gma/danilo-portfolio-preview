import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { findCover } from '../data'
import { useMedia } from '../hooks'
import { Arrow, Torn } from './pieces'

/** The albums on show, each with a pressing colour from the identity that sets off its artwork. */
const SHOWCASE = [
  ['surra', 'cream'],
  ['facada', 'green'],
  ['garage-fuzz', 'red'],
  ['huey', 'black'],
  ['bayside-kings', 'cream'],
].map(([slug, vinyl]) => ({ ...findCover(slug), vinyl }))

const LAST = SHOWCASE.length - 1

/** Share of the scroll where the first and the last record stay put. */
const HOLD = 0.05
/** Time constant of the glide that follows the scroll, in milliseconds. */
const GLIDE = 140

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

const ease = (value: number) => {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * How far the disc is out, by distance from the centre: it emerges while its
 * sleeve arrives from the right and slips back as the sleeve leaves to the left.
 */
const discOut = (distance: number) => ease((0.85 - distance) / 0.55) * ease((distance + 0.55) / 0.45)

/**
 * Album covers as records: the shelf glides with the scroll, each sleeve turns to
 * face the visitor and its disc slides out, spinning. With reduced motion it is a
 * plain sideways list.
 */
export function Records() {
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [offscreen, setOffscreen] = useState(true)
  const section = useRef<HTMLElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])

  // discs only turn while the shelf can be seen
  useEffect(() => {
    const element = section.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => setOffscreen(!entry.isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (still) return
    let frame = 0
    let last = 0
    let position: number | null = null

    /** where the scroll says the shelf should be, in records */
    const goal = () => {
      const element = section.current
      if (!element) return 0
      const track = element.offsetHeight - window.innerHeight
      const progress = -element.getBoundingClientRect().top / Math.max(1, track)
      return clamp((progress - HOLD) / (1 - 2 * HOLD), 0, 1) * LAST
    }

    // measured once per layout, so each frame only writes
    let width = 0
    let step = 0
    let shift = 0
    const measure = () => {
      const first = items.current[0]
      if (!first) return
      const style = window.getComputedStyle(first)
      width = first.offsetWidth
      step = parseFloat(style.getPropertyValue('--step'))
      shift = parseFloat(style.getPropertyValue('--shift'))
    }

    /* transforms are written straight to the two moving elements: custom properties
       would force the browser to restyle everything inside each record */
    const paint = (at: number) => {
      items.current.forEach((item, index) => {
        if (!item) return
        const distance = index - at
        const away = Math.min(Math.abs(distance), 2.5)
        const turn = clamp(distance, -1.25, 1.25)
        const out = discOut(distance)
        const x = (distance * step - out * shift) * width
        item.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, 0, ${(away * -110).toFixed(1)}px) rotateY(${(turn * -34).toFixed(2)}deg)`
        const disc = item.querySelector<HTMLElement>('.record__disc')
        if (disc) disc.style.transform = `translate3d(${(out * 54).toFixed(2)}%, 0, 0)`
        const opacity = clamp(2.6 - away, 0, 1).toFixed(2)
        if (item.style.opacity !== opacity) item.style.opacity = opacity
        const order = String(100 - Math.round(away * 10))
        if (item.style.zIndex !== order) item.style.zIndex = order
        // a disc inside its sleeve is not seen, so it does not need to turn
        item.toggleAttribute('data-out', out > 0.02)
      })
      setActive(Math.round(at))
    }

    const tick = (now: number) => {
      const target = goal()
      const elapsed = last ? Math.min(64, now - last) : 16
      last = now
      position = position === null ? target : position + (target - position) * (1 - Math.exp(-elapsed / GLIDE))
      if (Math.abs(target - position) < 0.001) position = target
      paint(position)
      if (position === target) {
        frame = 0
        last = 0
      } else frame = window.requestAnimationFrame(tick)
    }
    const wake = () => {
      frame ||= window.requestAnimationFrame(tick)
    }
    /** a new layout is drawn where it belongs, without gliding there */
    const reset = () => {
      measure()
      position = goal()
      paint(position)
      wake()
    }

    reset()
    // the saved scroll position is restored after mounting
    const settle = window.requestAnimationFrame(reset)
    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', reset)
    return () => {
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', reset)
      window.cancelAnimationFrame(frame)
      window.cancelAnimationFrame(settle)
    }
  }, [still])

  const show = useCallback(
    (index: number) => {
      const element = section.current
      if (!element || still) return
      const top = element.getBoundingClientRect().top + window.scrollY
      const track = element.offsetHeight - window.innerHeight
      const progress = HOLD + (1 - 2 * HOLD) * (clamp(index, 0, LAST) / LAST)
      window.scrollTo({ top: top + track * progress, behavior: 'smooth' })
    },
    [still],
  )

  const current = SHOWCASE[active]

  return (
    <section
      ref={section}
      className="records"
      style={{ '--count': SHOWCASE.length } as CSSProperties}
      data-paused={paused || undefined}
      data-offscreen={offscreen || undefined}
      aria-labelledby="records-title"
    >
      <div className="records__pin">
        <div className="records__head wrap">
          <h2 id="records-title">Album covers</h2>
          <p>Redesign of album cover arts for Brazilian underground bands</p>
        </div>

        <ul className="records__stage">
          {SHOWCASE.map((album, index) => (
            <li
              key={album.slug}
              ref={(node) => {
                items.current[index] = node
              }}
              className="record"
              data-active={still || index === active || undefined}
            >
              <Link
                to={`/work/album-covers?piece=${album.slug}`}
                aria-label={`${album.band}, ${album.title}`}
                // keyboard focus brings the record to the front
                onFocus={(event) => event.currentTarget.matches(':focus-visible') && show(index)}
              >
                <span className="record__disc" aria-hidden="true">
                  <span className={`record__vinyl record__vinyl--${album.vinyl}`}>
                    <img src={album.image.src} alt="" loading="lazy" decoding="async" />
                  </span>
                </span>
                <img className="record__sleeve" {...album.image} sizes="min(62vw, 46vh, 520px)" alt="" loading="lazy" decoding="async" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="records__foot wrap">
          <p className="records__caption">
            <span className="records__band">{still ? 'Five of the covers' : current.band}</span>
            {!still && (
              <span>
                {current.title} · {current.genre}
              </span>
            )}
          </p>
          {!still && (
            <div className="records__controls">
              <button type="button" className="round" onClick={() => show(active - 1)} disabled={active === 0} aria-label="Previous record">
                <Arrow back />
              </button>
              <span className="records__count">
                {active + 1} / {SHOWCASE.length}
              </span>
              <button type="button" className="round" onClick={() => show(active + 1)} disabled={active === LAST} aria-label="Next record">
                <Arrow />
              </button>
              <button type="button" className="round round--quiet" onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Spin the discs' : 'Stop the discs'} aria-pressed={paused}>
                <svg viewBox="0 0 24 24" className="arrow" aria-hidden="true">
                  <path d={paused ? 'M8 5l11 7-11 7z' : 'M9 5v14M15 5v14'} />
                </svg>
              </button>
            </div>
          )}
          <Link to="/work/album-covers" className="pill pill--cream records__all">
            See all album covers
          </Link>
        </div>
      </div>
      <Torn side="bottom" seed={83} tone="black" />
    </section>
  )
}
