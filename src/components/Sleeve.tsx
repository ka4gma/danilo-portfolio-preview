import { useEffect, useRef, useState } from 'react'
import { useMedia } from '../hooks'
import type { Picture } from '../data'

/**
 * A cover with its record behind it. The record slides out to the side when the
 * pointer is over the cover or when it is pressed (touch, keyboard); it never spins.
 */
export function Sleeve({ image, label, vinyl = 'black', band, title }: { image: Picture; label: string; vinyl?: 'red' | 'black' | 'cream' | 'green'; band: string; title?: string }) {
  const [over, setOver] = useState(false)
  const [pinned, setPinned] = useState(false)
  const hover = useMedia('(hover: hover)')
  const out = over || pinned
  // the record only shows once the cover is there, so an empty frame never has a disc behind it
  const [ready, setReady] = useState(false)
  const cover = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (cover.current?.complete && cover.current.naturalWidth) setReady(true)
  }, [])

  return (
    <figure className="sleeve" data-out={out || undefined} data-pinned={pinned || undefined} data-ready={ready || undefined}>
      <button
        type="button"
        className="sleeve__btn"
        aria-pressed={pinned}
        aria-label={`${label}: ${pinned ? 'guardar' : 'mostrar'} o disco`}
        onPointerEnter={(event) => event.pointerType === 'mouse' && setOver(true)}
        onPointerLeave={(event) => event.pointerType === 'mouse' && setOver(false)}
        onClick={() => setPinned((value) => !value)}
      >
        <span className="sleeve__disc" aria-hidden="true">
          <span className={`record__vinyl record__vinyl--${vinyl}`}>
            <img src={image.src} alt="" loading="lazy" decoding="async" />
          </span>
        </span>
        <img ref={cover} onLoad={() => setReady(true)} className="sleeve__cover" {...image} sizes="(max-width: 899px) 70vw, 640px" alt={label} loading="lazy" />
      </button>
      <figcaption>
        {band}
        <small>
          {title && `${title} · `}
          {hover ? 'clique para ver o disco' : 'toque para ver o disco'}
        </small>
      </figcaption>
    </figure>
  )
}
