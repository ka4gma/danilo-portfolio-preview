import { useCallback, useEffect, useRef, useState } from 'react'
import { asset, HANDLE } from '../data'
import { useMedia } from '../hooks'
import { Arrow, Piece, Torn, Wordmark, type PieceSpec } from './pieces'

type Phase = 'load' | 'splash' | 'exit'

const DESKTOP_STAGE: [number, number] = [1440, 506]
const MOBILE_STAGE: [number, number] = [390, 440]

const DESKTOP: PieceSpec[] = [
  { kind: 'work', work: 'zander', x: 150, y: 64, w: 228, r: -13, opacity: 0.22, blur: 8, from: [0, -90] },
  { kind: 'vinyl', x: 34, y: 338, w: 290, opacity: 0.5, blur: 7, from: [-90, 0] },
  { kind: 'vinyl', x: 915, y: 254, w: 330, shadow: [10, 16, 30, 0.45], from: [90, 170] },
  { kind: 'work', work: 'bayside-kings', x: 735, y: 256, w: 344, r: 4, shadow: [12, 26, 46, 0.55], from: [0, 180] },
  { kind: 'work', work: 'huey', x: 1180, y: 276, w: 306, r: 9, shadow: [-8, 22, 40, 0.55], from: [220, 70] },
  { kind: 'work', work: 'poster', x: 388, y: 262, w: 310, r: -8, shadow: [18, 36, 62, 0.65], from: [-220, 70] },
  { kind: 'vinyl', x: 1456, y: 452, w: 280, blur: 7, from: [150, 0] },
  { kind: 'strip', x: 640, y: 458, w: 426, r: -3, shadow: [0, 12, 22, 0.55], from: [0, 120] },
  { kind: 'tape', tape: 'red', x: 262, y: 70, w: 118, r: -34, from: [-220, 40] },
  { kind: 'tape', tape: 'cream', x: 735, y: 86, w: 130, r: 2, from: [0, 120] },
  { kind: 'tape', tape: 'cream', x: 1202, y: 124, w: 96, r: 9, from: [220, 40] },
]

const MOBILE: PieceSpec[] = [
  { kind: 'work', work: 'xico-picadinho', x: 372, y: 112, w: 140, r: 16, opacity: 0.35, blur: 5, from: [0, -40] },
  { kind: 'work', work: 'zander', x: 6, y: 420, w: 140, r: -18, opacity: 0.35, blur: 5, from: [-40, 0] },
  { kind: 'work', work: 'huey', x: 350, y: 396, w: 150, r: 12, opacity: 0.6, blur: 3, from: [100, 30] },
  { kind: 'vinyl', x: 300, y: 290, w: 170, shadow: [6, 10, 20, 0.45], from: [40, 80] },
  { kind: 'work', work: 'bayside-kings', x: 300, y: 178, w: 176, r: 6, shadow: [6, 16, 28, 0.55], from: [0, 80] },
  { kind: 'work', work: 'poster', x: 112, y: 268, w: 206, r: -8, shadow: [11, 22, 38, 0.65], from: [-100, 30] },
  { kind: 'strip', x: 178, y: 420, w: 300, r: -3, shadow: [0, 8, 16, 0.55], from: [0, 60] },
  { kind: 'tape', tape: 'red', x: 56, y: 130, w: 60, r: -36, from: [-100, 20] },
  { kind: 'tape', tape: 'cream', x: 300, y: 90, w: 80, r: 6, from: [0, 60] },
]

/** The client's logo animation, cut where "acima.co" finishes writing. */
const MOTION = asset('motion/logo-intro.mp4')
const MOTION_END = asset('motion/logo-intro-end.webp')

const HOLD = 150 // rest on the finished logo
const STALL = 2500 // video that has not started by now is replaced by its last frame
const STILL_TIME = 1500
const MAX_LOAD = 8000
const SPLASH_TIME = 1600
const EXIT_TIME = 800

const loaded = (image: HTMLImageElement) =>
  new Promise<void>((resolve) => {
    if (image.complete) return resolve()
    image.addEventListener('load', () => resolve(), { once: true })
    image.addEventListener('error', () => resolve(), { once: true })
  })

export function Intro({ onDone }: { onDone: () => void }) {
  const mobile = useMedia('(max-width: 899px) and (orientation: portrait)')
  const [phase, setPhase] = useState<Phase>('load')
  const [ready, setReady] = useState(false)
  const [played, setPlayed] = useState(false)
  /** autoplay refused, video missing or too slow: show the finished logo instead */
  const [still, setStill] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const stage = mobile ? MOBILE_STAGE : DESKTOP_STAGE

  // The next screen is already in the page (invisible): wait for its images while the logo plays.
  useEffect(() => {
    let cancelled = false
    const images = [...(root.current?.querySelectorAll<HTMLImageElement>('.intro__stage img, .intro__name img') ?? [])]
    void Promise.all([document.fonts.ready, ...images.map(loaded)]).then(() => {
      if (!cancelled) setReady(true)
    })
    // Never hold the visitor behind the intro.
    const cap = window.setTimeout(() => setPhase((current) => (current === 'load' ? 'splash' : current)), MAX_LOAD)
    return () => {
      cancelled = true
      window.clearTimeout(cap)
    }
  }, [])

  useEffect(() => {
    const element = video.current
    if (!element) return
    let active = true
    element.muted = true
    element.play().catch(() => active && setStill(true))
    const stall = window.setTimeout(() => element.currentTime === 0 && setStill(true), STALL)
    return () => {
      active = false
      window.clearTimeout(stall)
    }
  }, [])

  useEffect(() => {
    if (!still) return
    const timer = window.setTimeout(() => setPlayed(true), STILL_TIME)
    return () => window.clearTimeout(timer)
  }, [still])

  useEffect(() => {
    if (phase !== 'load' || !played || !ready) return
    const timer = window.setTimeout(() => setPhase('splash'), HOLD)
    return () => window.clearTimeout(timer)
  }, [phase, played, ready])

  useEffect(() => {
    if (phase !== 'splash') return
    const timer = window.setTimeout(() => setPhase('exit'), SPLASH_TIME)
    return () => window.clearTimeout(timer)
  }, [phase])

  // Hand the name over to the Home wordmark, then unmount.
  useEffect(() => {
    if (phase !== 'exit') return
    // Give the page its scrollbar back first, so the target is measured at its final width.
    const page = document.documentElement
    page.classList.add('is-landing')
    const from = root.current?.querySelector<HTMLElement>('.intro__name .wordmark')
    const to = document.querySelector<HTMLElement>('[data-home-wordmark] .wordmark')
    if (from && to) {
      const a = from.getBoundingClientRect()
      const b = to.getBoundingClientRect()
      from.style.transformOrigin = '0 0'
      from.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})`
    }
    const timer = window.setTimeout(onDone, EXIT_TIME)
    return () => {
      window.clearTimeout(timer)
      page.classList.remove('is-landing')
    }
  }, [phase, onDone])

  const close = useCallback(() => onDone(), [onDone])

  useEffect(() => {
    root.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  return (
    <div ref={root} className="intro grain" data-phase={phase} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Introduction">
      <div className="intro__top">
        <div className="intro__stage" style={{ '--stage-w': stage[0], '--stage-h': stage[1] } as React.CSSProperties} aria-hidden="true">
          {(mobile ? MOBILE : DESKTOP).map((spec, index) => (
            <Piece key={index} spec={spec} stage={stage} box={mobile ? 'min(110vw, 720px)' : '100vw'} />
          ))}
        </div>
      </div>

      <div className="intro__sheet grain">
        <Torn side="top" seed={11} />
        <Torn side="top" seed={11} tone="green" />
        <div className="intro__inner">
          <div className="intro__name">
            <Wordmark stacked={mobile} />
          </div>
          <div className="intro__info">
            <span className="intro__role">graphic designer</span>
            <span className="intro__place">São Paulo, Brazil — since 2023</span>
            <span className="intro__handle">{HANDLE}</span>
          </div>
        </div>
      </div>

      <div className="intro__motion" role="img" aria-label="acima.co logo animation">
        {still ? (
          <img src={MOTION_END} width={600} height={600} alt="" />
        ) : (
          <video
            ref={video}
            src={MOTION}
            width={600}
            height={600}
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            onEnded={() => setPlayed(true)}
            onError={() => setStill(true)}
          />
        )}
      </div>

      <button type="button" className="skip-intro" onClick={close}>
        Skip intro <Arrow />
      </button>
    </div>
  )
}
