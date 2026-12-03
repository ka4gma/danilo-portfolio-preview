import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { asset, type Picture, type Shot } from '../data'
import { useMedia } from '../hooks'

/** The artwork as AVIF where the browser reads it, WebP everywhere else. */
function Art({ picture, sizes, alt, className, loading }: { picture: Picture; sizes: string; alt: string; className?: string; loading: 'eager' | 'lazy' }) {
  return (
    <picture>
      {picture.avifSet && <source type="image/avif" srcSet={picture.avifSet} sizes={sizes} />}
      <img src={picture.src} srcSet={picture.srcSet} width={picture.width} height={picture.height} sizes={sizes} alt={alt} className={className} loading={loading} decoding="async" draggable={false} />
    </picture>
  )
}

/**
 * One artwork in its two versions, colour and black and white, split by a line
 * the visitor moves. The control is a real range input laid over the picture:
 * mouse, touch and arrow keys all work, and a screen reader hears the share of each.
 */
export function Versions({ colour, mono, sizes, eager }: { colour: Shot; mono: Shot; sizes: string; eager?: boolean }) {
  const calm = useMedia('(prefers-reduced-motion: reduce)')
  const [cut, setCut] = useState(50)
  const stage = useRef<HTMLDivElement>(null)
  const touched = useRef(false)
  // the pictures start downloading well before the plate comes into view, so the line has something to uncover
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        watch.disconnect()
      },
      { rootMargin: '2400px 0px' },
    )
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  // the skull shuts its mouth while the line is moving and opens it again when it rests
  const [moving, setMoving] = useState(false)
  const rest = useRef(0)
  const move = () => {
    setMoving(true)
    window.clearTimeout(rest.current)
    rest.current = window.setTimeout(() => setMoving(false), 260)
  }
  useEffect(() => () => window.clearTimeout(rest.current), [])

  // First time it is in view the colour version opens up to the middle, so the other one is seen to be there.
  useEffect(() => {
    const el = stage.current
    if (calm || !el || touched.current) return
    let frame = 0
    setCut(100)
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        const start = performance.now()
        const run = (now: number) => {
          if (touched.current) return
          const t = Math.min(1, (now - start) / 1300)
          setCut(Math.round(100 - 50 * (1 - Math.pow(1 - t, 3))))
          move()
          if (t < 1) frame = requestAnimationFrame(run)
        }
        frame = requestAnimationFrame(run)
      },
      { threshold: 0.6 },
    )
    watch.observe(el)
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [calm])

  return (
    <figure className="plate plate--6 versions">
      <div className="versions__stage" ref={stage} style={{ '--cut': `${cut}%` } as CSSProperties}>
        <Art picture={colour.image} sizes={sizes} alt={colour.alt} loading={eager || near ? 'eager' : 'lazy'} />
        <Art picture={mono.image} sizes={sizes} alt={mono.alt} className="versions__mono" loading={eager || near ? 'eager' : 'lazy'} />
        <span className="versions__line" aria-hidden="true">
          <span className="versions__grip" data-closed={moving || undefined}>
            <img className="versions__skull" src={asset('art/skull-96.webp')} srcSet={`${asset('art/skull-96.webp')} 96w, ${asset('art/skull-192.webp')} 192w`} sizes="96px" width={96} height={158} alt="" draggable={false} />
            <img className="versions__skull versions__skull--shut" src={asset('art/skull-closed-96.webp')} srcSet={`${asset('art/skull-closed-96.webp')} 96w, ${asset('art/skull-closed-192.webp')} 192w`} sizes="96px" width={96} height={158} alt="" draggable={false} />
          </span>
        </span>
        <span className="versions__tag versions__tag--colour" aria-hidden="true" style={{ opacity: cut > 16 ? 1 : 0 }}>
          cor
        </span>
        <span className="versions__tag versions__tag--mono" aria-hidden="true" style={{ opacity: cut < 84 ? 1 : 0 }}>
          p&amp;b
        </span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={cut}
          aria-label={`${colour.caption}: comparar a versão em cores e a em preto e branco`}
          aria-valuetext={`${cut}% em cores à esquerda, ${100 - cut}% em preto e branco à direita`}
          onPointerDown={() => {
            touched.current = true
            move()
          }}
          onKeyDown={() => (touched.current = true)}
          onChange={(event) => {
            setCut(Number(event.target.value))
            move()
          }}
        />
      </div>
      <figcaption>
        {colour.caption} <small>arraste para ver o preto e branco</small>
      </figcaption>
    </figure>
  )
}
