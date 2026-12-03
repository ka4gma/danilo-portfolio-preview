import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Picture } from '../data'

/** sheets showing under the top one */
const BEHIND = 3
/** px of sideways travel, or px per ms at release, that turns a sheet */
const COMMIT = 48
const FLICK = 0.3

/** each sheet keeps its own slight tilt wherever it sits in the pile */
const tilt = (index: number) => ((index * 47) % 11) - 5

/** A pile of posters to flip through: drag it, tap it or use the arrow keys. */
export function Zine({ items }: { items: { slug: string; image: Picture; alt: string }[] }) {
  const COUNT = items.length
  const [turn, setTurn] = useState<{ index: number; moving: { index: number; way: 'out' | 'in' } | null }>({ index: 0, moving: null })
  const pile = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; at: [number, number][]; sheet: HTMLElement } | null>(null)
  /** set when a gesture already did the work of the click that follows it */
  const handled = useRef(false)
  const { index, moving } = turn

  const step = (by: 1 | -1) =>
    setTurn((current) => {
      const next = (current.index + by + COUNT) % COUNT
      return { index: next, moving: by === 1 ? { index: current.index, way: 'out' } : { index: next, way: 'in' } }
    })

  const release = (sheet: HTMLElement) => {
    sheet.style.translate = ''
    sheet.style.rotate = ''
    sheet.style.transition = ''
  }

  // a sheet thrown away leaves from where the finger let go; every other one rests in place
  useEffect(() => pile.current!.querySelectorAll<HTMLElement>('.zine__sheet:not(.is-out)').forEach(release), [turn])

  const down = (event: PointerEvent<HTMLButtonElement>) => {
    handled.current = false
    if (event.button !== 0 || !event.isPrimary) return
    const sheet = event.currentTarget.querySelector<HTMLElement>('[data-depth="0"]')!
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, at: [[event.timeStamp, event.clientX]], sheet }
  }
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const held = drag.current
    if (!held || event.pointerId !== held.id) return
    const dx = event.clientX - held.x
    if (!handled.current) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(event.clientY - held.y)) return
      handled.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
      held.sheet.style.transition = 'none'
    }
    held.at.push([event.timeStamp, event.clientX])
    held.sheet.style.translate = `${dx}px 0`
    held.sheet.style.rotate = `${dx / 28}deg`
  }
  const up = (event: PointerEvent<HTMLButtonElement>) => {
    const held = drag.current
    if (!held || event.pointerId !== held.id) return
    drag.current = null
    if (!handled.current) return
    const dx = event.clientX - held.x
    const [since, from] = held.at.find(([time]) => event.timeStamp - time <= 100) ?? held.at[held.at.length - 1]
    const speed = (event.clientX - from) / Math.max(16, event.timeStamp - since)
    held.sheet.style.transition = ''
    if (dx <= -COMMIT || speed <= -FLICK) return step(1)
    release(held.sheet)
    if (dx >= COMMIT || speed >= FLICK) step(-1)
  }
  const cancel = () => {
    if (drag.current) release(drag.current.sheet)
    drag.current = null
  }
  const key = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    step(event.key === 'ArrowRight' ? 1 : -1)
  }

  return (
    <div className="zine">
      <button
        ref={pile}
        type="button"
        className="zine__pile"
        aria-describedby="zine-help"
        onClick={() => {
          if (!handled.current) step(1)
          handled.current = false
        }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        onKeyDown={key}
      >
        {items.map((item, position) => {
          const depth = (position - index + COUNT) % COUNT
          const flying = moving?.index === position ? moving.way : null
          // the last sheet stays ready so stepping back shows it at once
          if (depth > BEHIND && depth !== COUNT - 1 && !flying) return null
          return (
            <img
              key={item.slug}
              {...item.image}
              className={`zine__sheet${flying ? ` is-${flying}` : ''}`}
              data-depth={depth > BEHIND ? 'under' : depth}
              style={{ ['--tilt' as string]: `${tilt(position)}deg` }}
              sizes="(max-width: 899px) 74vw, 440px"
              alt={depth === 0 ? item.alt : ''}
              aria-hidden={depth === 0 ? undefined : true}
              loading="lazy"
              draggable={false}
              onAnimationEnd={() => setTurn((current) => ({ ...current, moving: null }))}
            />
          )
        })}
      </button>
      <p className="zine__count" aria-live="polite">
        {String(index + 1).padStart(2, '0')} / {COUNT}
      </p>
      <p className="zine__help" id="zine-help">
        toque ou arraste a pilha para folhear.
      </p>
    </div>
  )
}
