import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { CREATED as SHOWCASE } from '../data'
import { readSession, useMedia, writeSession } from '../hooks'
import { useAlbumPlayer } from './useAlbumPlayer'

const LAST = SHOWCASE.length - 1

/** Share of the scroll where the first and the last record stay put. */
const HOLD = 0.05
/** Time constant of the glide that follows the scroll or the finger, in milliseconds. */
const GLIDE = 140
/** Finger travel, in record widths, that moves the shelf by one record. */
const REACH = 0.9
/** Movement before a touch counts as a drag, in pixels. */
const SLOP = 8
/** Release speed that carries on to the next record, in pixels per millisecond. */
const FLICK = 0.3
/** How far back the release speed is measured, in milliseconds. */
const RECENT = 100
/** A slower drag still moves on once the finger has travelled this far, in pixels. */
const COMMIT = 48
const SAVED = 'df-record'
/** how long a click waits to see whether a second one follows */
const DOUBLE = 280
/** how the music is started: a button under each cover, a double click on the disc, or both (`?play=botao|duplo`) */
const MODE = (() => {
  const asked = new URLSearchParams(window.location.search).get('play')
  return asked === 'botao' || asked === 'duplo' ? asked : 'ambos'
})()
const TRACKS = SHOWCASE.map((album) => album.audio)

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
 * Album covers as records: each sleeve turns to face the visitor and its disc
 * slides out, spinning. On a wide screen the page scroll moves the shelf; on
 * phones and touch screens the finger drags it sideways and the page scrolls past
 * as usual. With reduced motion it is a plain sideways list.
 */
export function Records() {
  const still = useMedia('(prefers-reduced-motion: reduce)')
  const touch = useMedia('(max-width: 899px), (pointer: coarse)')
  const swipe = touch && !still
  const [active, setActive] = useState(0)
  const [offscreen, setOffscreen] = useState(true)
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLUListElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])
  /** brings a record to the front, however the shelf is being driven */
  const go = useRef<(index: number) => void>(() => {})
  /** the click that ends a drag must not open a record */
  const dragged = useRef(false)
  const navigate = useNavigate()
  const player = useAlbumPlayer(TRACKS)
  const wait = useRef(0)
  const last = useRef({ index: -1, time: 0 })
  useEffect(() => () => window.clearTimeout(wait.current), [])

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
    const element = section.current
    const shelf = stage.current
    if (!element || !shelf) return
    let frame = 0
    let last = 0
    let position: number | null = null
    /** where a swiped shelf is heading */
    let chosen = swipe ? clamp(Number(readSession(SAVED)) || 0, 0, LAST) : 0

    /** where the shelf should be, in records */
    const goal = () => {
      if (swipe) return chosen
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
      setActive(clamp(Math.round(at), 0, LAST))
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

    const choose = (index: number) => {
      chosen = clamp(index, 0, LAST)
      writeSession(SAVED, String(chosen))
      wake()
    }

    go.current = (index) => {
      if (swipe) return choose(index)
      const top = element.getBoundingClientRect().top + window.scrollY
      const track = element.offsetHeight - window.innerHeight
      const progress = HOLD + (1 - 2 * HOLD) * (clamp(index, 0, LAST) / LAST)
      window.scrollTo({ top: top + track * progress, behavior: 'smooth' })
    }

    // ---- the finger ----
    // one gesture goes at most one record away from the one it started on
    type Point = { x: number; time: number }
    let finger: { id: number; x: number; y: number; from: number; home: number; trail: Point[]; moving: boolean } | null = null

    const down = (event: PointerEvent) => {
      dragged.current = false
      if (!event.isPrimary || event.button !== 0) return
      const from = position ?? chosen
      finger = { id: event.pointerId, x: event.clientX, y: event.clientY, from, home: Math.round(from), trail: [{ x: event.clientX, time: event.timeStamp }], moving: false }
    }
    const move = (event: PointerEvent) => {
      if (!finger || event.pointerId !== finger.id) return
      const dx = event.clientX - finger.x
      if (!finger.moving) {
        // an up or down movement belongs to the page
        if (Math.abs(dx) < SLOP || Math.abs(dx) < Math.abs(event.clientY - finger.y)) return
        finger.moving = true
        dragged.current = true
        shelf.setPointerCapture(event.pointerId)
      }
      finger.trail.push({ x: event.clientX, time: event.timeStamp })
      while (finger.trail.length > 1 && event.timeStamp - finger.trail[0].time > RECENT) finger.trail.shift()
      let next = clamp(finger.from - dx / (width * REACH), finger.home - 1, finger.home + 1)
      // resistance past the two ends
      if (next < 0) next *= 0.3
      if (next > LAST) next = LAST + (next - LAST) * 0.3
      chosen = next
      position = next
      paint(next)
    }
    const release = (event: PointerEvent) => {
      if (!finger || event.pointerId !== finger.id) return
      const { moving, trail, home, x } = finger
      finger = null
      if (!moving) return
      // speed over the last moments only: a finger that stopped before lifting did not flick
      const since = trail.find((point) => event.timeStamp - point.time <= RECENT)
      const speed = since && event.timeStamp > since.time ? (event.clientX - since.x) / (event.timeStamp - since.time) : 0
      const at = position ?? chosen
      const travel = event.clientX - x
      const step = Math.abs(travel) > COMMIT ? -Math.sign(travel) : 0
      const aim = speed < -FLICK ? Math.floor(at) + 1 : speed > FLICK ? Math.ceil(at) - 1 : home + step
      choose(clamp(aim, home - 1, home + 1))
    }

    reset()
    // the saved scroll position is restored after mounting
    const settle = window.requestAnimationFrame(reset)
    window.addEventListener('resize', reset)
    if (swipe) {
      shelf.addEventListener('pointerdown', down)
      shelf.addEventListener('pointermove', move)
      shelf.addEventListener('pointerup', release)
      shelf.addEventListener('pointercancel', release)
    } else window.addEventListener('scroll', wake, { passive: true })
    return () => {
      go.current = () => {}
      window.removeEventListener('resize', reset)
      window.removeEventListener('scroll', wake)
      shelf.removeEventListener('pointerdown', down)
      shelf.removeEventListener('pointermove', move)
      shelf.removeEventListener('pointerup', release)
      shelf.removeEventListener('pointercancel', release)
      window.cancelAnimationFrame(frame)
      window.cancelAnimationFrame(settle)
    }
  }, [still, swipe])

  const onClick = useCallback(
    (event: MouseEvent, index: number) => {
      if (swipe) {
        if (dragged.current) {
          event.preventDefault()
          dragged.current = false
          return
        }
        if (index !== active && event.detail > 0) {
          // a tap on a record at the side brings it to the front first
          event.preventDefault()
          go.current(index)
          return
        }
      }
      // a record without a track just opens
      if (!SHOWCASE[index].audio) return
      if (MODE === 'botao' || event.detail === 0) return
      // a double click plays the record; a single one opens it once no second click follows
      event.preventDefault()
      window.clearTimeout(wait.current)
      // own timing: touch screens do not always report a click count above 1
      const now = performance.now()
      const second = event.detail > 1 || (last.current.index === index && now - last.current.time < DOUBLE)
      last.current = second ? { index: -1, time: 0 } : { index, time: now }
      if (second) player.toggle(index)
      else wait.current = window.setTimeout(() => navigate(SHOWCASE[index].to), DOUBLE)
    },
    [swipe, active, navigate, player],
  )

  const current = SHOWCASE[active]

  return (
    <section
      ref={section}
      className="records"
      style={{ '--count': SHOWCASE.length } as CSSProperties}
      data-swipe={swipe || undefined}
      data-offscreen={offscreen || undefined}
      aria-labelledby="records-title"
    >
      <div className="records__pin">
        <div className="records__head wrap">
          <h2 id="records-title">Design de Álbuns</h2>
          <p>artwork cover design</p>
        </div>

        <ul ref={stage} className="records__stage" onDragStart={(event) => event.preventDefault()}>
          {SHOWCASE.map((album, index) => (
            <li
              key={album.slug}
              ref={(node) => {
                items.current[index] = node
              }}
              className="record"
              data-active={still || index === active || undefined}
              data-playing={player.playing === index || undefined}
            >
              <Link
                to={album.to}
                aria-label={`${album.band}, ${album.title}`}
                onClick={(event) => onClick(event, index)}
                // keyboard focus brings the record to the front
                onFocus={(event) => event.currentTarget.matches(':focus-visible') && go.current(index)}
              >
                <span className="record__disc" aria-hidden="true">
                  <span className={`record__vinyl record__vinyl--${album.vinyl}`}>
                    <img src={album.image.src} alt="" loading="lazy" decoding="async" />
                  </span>
                </span>
                <img className="record__sleeve" {...album.image} sizes="min(62vw, 46vh, 520px)" alt="" loading="lazy" decoding="async" />
              </Link>
              {MODE !== 'duplo' && album.audio && (
                <button
                  type="button"
                  className="btn98 record__play"
                  aria-pressed={player.playing === index}
                  aria-label={`${player.playing === index ? 'Pausar' : 'Tocar'} ${album.band}, ${album.title}`}
                  onClick={() => player.toggle(index)}
                >
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
                    {player.playing === index ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2 1l9 5-9 5z" />}
                  </svg>
                  {player.playing === index ? 'pausar' : 'tocar'}
                </button>
              )}
            </li>
          ))}
        </ul>

        <div className="records__foot wrap">
          <p className="records__caption">
            <span className="records__band">{still ? 'Capas criadas' : current.band}</span>
            {!still && (
              <span>
                {current.title} · {current.genre}
              </span>
            )}
          </p>
          {MODE !== 'botao' && (still || current.audio) && <p className="records__hint">{touch ? 'toque duas vezes no disco para tocar' : 'clique duas vezes no disco para tocar'}</p>}
          {!still && (
            <p className="records__count">
              <strong>{active + 1}</strong> / {SHOWCASE.length}
            </p>
          )}
          <Link to="/pastas/albuns" className="btn98 records__all">
            veja mais
          </Link>
        </div>
      </div>
    </section>
  )
}
