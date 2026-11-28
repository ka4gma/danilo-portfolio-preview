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

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Rests on each record, then travels to the next one. */
const settle = (position: number) => {
  const whole = Math.floor(position)
  const part = clamp((position - whole - 0.18) / 0.64, 0, 1)
  return whole + part * part * (3 - 2 * part)
}

/**
 * Album covers as records: scrolling brings each sleeve to face the visitor and
 * the disc slides out of it. With reduced motion it is a plain sideways list.
 */
export function Records() {
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const [active, setActive] = useState(0)
  const section = useRef<HTMLElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    if (still) return
    let frame = 0
    const render = () => {
      frame = 0
      const element = section.current
      if (!element) return
      const track = element.offsetHeight - window.innerHeight
      const progress = clamp(-element.getBoundingClientRect().top / Math.max(1, track), 0, 1)
      const position = settle(progress * LAST)
      items.current.forEach((item, index) => {
        if (!item) return
        const distance = index - position
        const away = Math.abs(distance)
        item.style.setProperty('--d', distance.toFixed(4))
        item.style.setProperty('--away', Math.min(away, 2.5).toFixed(4))
        item.style.setProperty('--turn', clamp(distance, -1, 1).toFixed(4))
        item.style.setProperty('--out', clamp(1 - away * 1.8, 0, 1).toFixed(4))
        item.style.opacity = String(clamp(2.4 - away, 0, 1))
        item.style.zIndex = String(100 - Math.round(away * 10))
      })
      setActive(Math.round(position))
    }
    const request = () => {
      frame ||= window.requestAnimationFrame(render)
    }
    render()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      window.cancelAnimationFrame(frame)
    }
  }, [still])

  const show = useCallback(
    (index: number) => {
      const element = section.current
      if (!element || still) return
      const top = element.getBoundingClientRect().top + window.scrollY
      const track = element.offsetHeight - window.innerHeight
      window.scrollTo({ top: top + (track * clamp(index, 0, LAST)) / LAST, behavior: 'smooth' })
    },
    [still],
  )

  const current = SHOWCASE[active]

  return (
    <section ref={section} className="records" style={{ '--count': SHOWCASE.length } as CSSProperties} aria-labelledby="records-title">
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
