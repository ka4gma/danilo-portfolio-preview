import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { art, HANDLE } from '../data'
import { useMedia } from '../hooks'
import { Arrow, Piece, Torn, Wordmark, type PieceSpec } from './pieces'

type Phase = 'load' | 'splash' | 'exit'

const DESKTOP_STAGE: [number, number] = [1440, 506]
const MOBILE_STAGE: [number, number] = [390, 440]

const DESKTOP: PieceSpec[] = [
  { kind: 'words', x: 150, y: 64, w: 228, r: -13, opacity: 0.16, blur: 8, from: [0, -90] },
  { kind: 'vinyl', x: 34, y: 338, w: 290, opacity: 0.5, blur: 7, from: [-90, 0] },
  { kind: 'vinyl', x: 915, y: 254, w: 330, shadow: [10, 16, 30, 0.45], from: [90, 170] },
  { kind: 'sleeve', x: 735, y: 256, w: 344, r: 4, shadow: [12, 26, 46, 0.55], from: [0, 180] },
  { kind: 'street', x: 1170, y: 276, w: 282, r: 9, shadow: [-8, 22, 40, 0.55], from: [220, 70] },
  { kind: 'words', x: 388, y: 268, w: 336, r: -8, shadow: [18, 36, 62, 0.65], from: [-220, 70] },
  { kind: 'vinyl', x: 1456, y: 452, w: 280, blur: 7, from: [150, 0] },
  { kind: 'strip', x: 640, y: 458, w: 426, r: -3, shadow: [0, 12, 22, 0.55], from: [0, 120] },
  { kind: 'tape', tape: 'red', x: 270, y: 62, w: 118, r: -34, from: [-220, 40] },
  { kind: 'tape', tape: 'cream', x: 735, y: 86, w: 130, r: 2, from: [0, 120] },
  { kind: 'tape', tape: 'cream', x: 1198, y: 88, w: 96, r: 9, from: [220, 40] },
]

const MOBILE: PieceSpec[] = [
  { kind: 'street', x: 372, y: 120, w: 140, r: 16, opacity: 0.3, blur: 5, from: [0, -40] },
  { kind: 'words', x: 6, y: 420, w: 140, r: -18, opacity: 0.3, blur: 5, from: [-40, 0] },
  { kind: 'street', x: 350, y: 396, w: 132, r: 12, opacity: 0.55, blur: 3, from: [100, 30] },
  { kind: 'vinyl', x: 300, y: 290, w: 170, shadow: [6, 10, 20, 0.45], from: [40, 80] },
  { kind: 'sleeve', x: 300, y: 178, w: 176, r: 6, shadow: [6, 16, 28, 0.55], from: [0, 80] },
  { kind: 'words', x: 112, y: 270, w: 218, r: -8, shadow: [11, 22, 38, 0.65], from: [-100, 30] },
  { kind: 'strip', x: 178, y: 420, w: 300, r: -3, shadow: [0, 8, 16, 0.55], from: [0, 60] },
  { kind: 'tape', tape: 'red', x: 70, y: 120, w: 60, r: -36, from: [-100, 20] },
  { kind: 'tape', tape: 'cream', x: 300, y: 90, w: 80, r: 6, from: [0, 60] },
]

const MIN_LOAD = 1200
const MAX_LOAD = 4000
const SPLASH_TIME = 2300
const EXIT_TIME = 800

const preload = (src: string) =>
  new Promise<void>((resolve) => {
    const image = new Image()
    image.onload = image.onerror = () => resolve()
    image.src = src
  })

export function Intro({ onDone }: { onDone: () => void }) {
  const mobile = useMedia('(max-width: 899px) and (orientation: portrait)')
  const [phase, setPhase] = useState<Phase>('load')
  const root = useRef<HTMLDivElement>(null)
  const stage = mobile ? MOBILE_STAGE : DESKTOP_STAGE

  // Leave the loader as soon as content is ready, never before MIN_LOAD nor after MAX_LOAD.
  useEffect(() => {
    let cancelled = false
    const ready = Promise.all([
      document.fonts.ready,
      ...['zine-words', 'zine-street', 'zine-sleeve', 'zine-vinyl', 'zine-strip', 'wordmark-line', 'wordmark-danilo', 'wordmark-ferreira'].map((name) =>
        preload(art(name)),
      ),
    ])
    const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))
    void Promise.all([Promise.race([ready, wait(MAX_LOAD)]), wait(MIN_LOAD)]).then(() => {
      if (!cancelled) setPhase((current) => (current === 'load' ? 'splash' : current))
    })
    return () => {
      cancelled = true
    }
  }, [])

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

  // In the loading state the name sits in the centre of the screen.
  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const measure = () => {
      const name = element.querySelector<HTMLElement>('.intro__name')
      const role = element.querySelector<HTMLElement>('.intro__role')
      if (!name || !role) return
      const box = element.getBoundingClientRect()
      const scale = mobile ? 0.84 : 0.57
      const nameH = name.offsetHeight * scale
      const gap = mobile ? 72 : 92
      const top = (box.height - nameH - gap - role.offsetHeight) / 2 - 10
      element.style.setProperty('--name-scale', String(scale))
      element.style.setProperty('--name-x', `${(box.width - name.offsetWidth * scale) / 2 - name.offsetLeft - (name.offsetParent as HTMLElement).offsetLeft}px`)
      element.style.setProperty('--name-y', `${top - name.offsetTop - (name.offsetParent as HTMLElement).offsetTop}px`)
      element.style.setProperty('--role-x', `${(box.width - role.offsetWidth) / 2 - role.offsetLeft - (role.offsetParent as HTMLElement).offsetLeft}px`)
      element.style.setProperty('--role-y', `${top + nameH + gap - role.offsetTop - (role.offsetParent as HTMLElement).offsetTop}px`)
      element.style.setProperty('--rule-top', `${top + nameH + gap / 2}px`)
      const first = element.querySelector<HTMLElement>('.wordmark__first')
      if (first) element.style.setProperty('--first-x', `${(name.offsetWidth - first.offsetWidth) / 2}px`)
    }
    measure()
    void document.fonts.ready.then(measure)
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    element.querySelectorAll('img').forEach((image) => image.addEventListener('load', measure))
    return () => observer.disconnect()
  }, [mobile])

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
            <Piece key={index} spec={spec} stage={stage} />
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
          <p className="intro__concept">{mobile ? 'conceptual graphics' : 'conceptual graphics — words from Danilo’s bio, not client projects'}</p>
        </div>
      </div>

      <span className="intro__rule" aria-hidden="true" />
      <p className="intro__pending">Provisional loader — logo motion awaiting client confirmation</p>
      <button type="button" className="skip-intro" onClick={close}>
        Skip intro <Arrow />
      </button>
    </div>
  )
}
