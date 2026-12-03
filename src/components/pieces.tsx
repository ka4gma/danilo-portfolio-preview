import type { CSSProperties } from 'react'
import { art, asset, findCover, findProject, EMAIL, HANDLE, INSTAGRAM_URL, METAL_PUNK, WHATSAPP } from '../data'

/** a real piece: the poster, a merch photo ("merch:slug") or an album cover by slug */
const workImage = (work: string) => {
  if (work === 'poster') return METAL_PUNK.poster.image
  if (work.startsWith('merch:')) return findProject(work.slice(6)).card
  return findCover(work).image
}

export interface PieceSpec {
  kind: 'tape' | 'work'
  /** for kind 'work' */
  work?: string
  /** centre and width in design pixels of the surrounding stage */
  x: number
  y: number
  w: number
  r?: number
  opacity?: number
  blur?: number
  /** x, y, blur, alpha */
  shadow?: [number, number, number, number]
  tape?: 'red' | 'cream'
  /** entrance offset in design pixels */
  from?: [number, number]
}

/** A collage layer placed in percentages of a stage, so it scales with it. */
export interface Loading {
  /** CSS length of the stage on screen, used to pick an image size */
  box: string
  lazy?: boolean
}

export function Piece({ spec, stage, box, lazy }: { spec: PieceSpec; stage: [number, number] } & Loading) {
  const [stageW, stageH] = stage
  const image = spec.kind === 'work' ? workImage(spec.work!) : null
  const ratio = image ? image.height / image.width : 44 / 220
  const height = spec.w * ratio
  const filters: string[] = []
  if (spec.blur) filters.push(`blur(${(spec.blur / stageW) * 100}cqw)`)
  if (spec.shadow) {
    const [x, y, blur, alpha] = spec.shadow
    const q = (value: number) => `${(value / stageW) * 100}cqw`
    filters.push(`drop-shadow(${q(x)} ${q(y)} ${q(blur / 2)} rgb(0 0 0 / ${alpha}))`)
  }
  const style = {
    left: `${((spec.x - spec.w / 2) / stageW) * 100}%`,
    top: `${((spec.y - height / 2) / stageH) * 100}%`,
    width: `${(spec.w / stageW) * 100}%`,
    aspectRatio: `${1 / ratio}`,
    '--r': `${spec.r ?? 0}deg`,
    '--o': spec.opacity ?? 1,
    '--fx': `${((spec.from?.[0] ?? 0) / stageW) * 100}cqw`,
    '--fy': `${((spec.from?.[1] ?? 0) / stageW) * 100}cqw`,
    filter: filters.join(' ') || undefined,
  } as CSSProperties

  if (spec.kind === 'tape') return <span className={`piece tape tape--${spec.tape ?? 'red'}`} style={style} />
  // blurred background layers can use a smaller file
  const share = (spec.w / stageW) * (spec.blur ? 0.5 : 1)
  return (
    <img
      className="piece"
      style={style}
      src={image!.src}
      srcSet={image!.srcSet}
      sizes={`calc(${box} * ${share.toFixed(3)})`}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      fetchPriority="low"
      alt=""
      draggable={false}
    />
  )
}

/** Deterministic torn-paper edge, seeded so it never changes between renders. */
function tornPath(width: number, height: number, seed: number, amplitude: number, side: 'top' | 'bottom') {
  let state = seed
  const random = () => {
    state = (state * 9301 + 49297) % 233280
    return state / 233280
  }
  const steps = Math.round(width / 12)
  const points: string[] = []
  for (let i = 0; i <= steps; i++) {
    const jitter = 4 + random() * amplitude + Math.sin(i / 7) * 3
    const y = side === 'top' ? jitter : height - jitter
    points.push(`${((width * i) / steps).toFixed(1)} ${y.toFixed(1)}`)
  }
  const base = side === 'top' ? height : 0
  return `M0 ${base} L${points.join(' L')} L${width} ${base} Z`
}

export function Torn({ side, seed = 31, tone = 'cream' }: { side: 'top' | 'bottom'; seed?: number; tone?: 'cream' | 'green' | 'black' }) {
  const width = 1440
  const height = 26
  return (
    <svg className={`torn torn--${side} torn--${tone}`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={tornPath(width, height, seed, 14, side)} />
    </svg>
  )
}

export function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={back ? 'M20 12H4M11 5l-7 7 7 7' : 'M4 12h16M13 5l7 7-7 7'} />
    </svg>
  )
}

export function Wordmark({ stacked }: { stacked: boolean }) {
  if (!stacked) {
    return <img className="wordmark wordmark--line" src={art('wordmark-line')} width={1495} height={147} alt="Danilo Ferreira" />
  }
  return (
    <span className="wordmark wordmark--stacked" role="img" aria-label="Danilo Ferreira">
      <img className="wordmark__first" src={art('wordmark-danilo')} alt="" />
      <img className="wordmark__last" src={art('wordmark-ferreira')} alt="" />
    </span>
  )
}

/** The logo of the Home and the folders: the blackletter D with the name. */
export function Logo() {
  return <img className="logo" src={asset('art/wordmark-logo.webp')} width={1000} height={367} alt="Danilo Ferreira" fetchPriority="high" />
}

/** the three ways to reach him: Instagram, WhatsApp and e-mail, each a pill */
export function ContactLinks() {
  return (
    <div className="contact-links">
      <Instagram className="pill pill--cream pill--large" />
      <a className="pill pill--cream pill--large" href={WHATSAPP.url} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${WHATSAPP.label}, opens in a new tab`}>
        whatsapp {WHATSAPP.label}
      </a>
      <a className="pill pill--cream pill--large" href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
    </div>
  )
}

export function Instagram({ className }: { className: string }) {
  return (
    <a className={className} href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label={`${HANDLE} on Instagram, opens in a new tab`}>
      {HANDLE}
    </a>
  )
}
