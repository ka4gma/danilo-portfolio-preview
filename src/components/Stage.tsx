import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { HANDLE } from '../data'
import { useIsMobile } from '../hooks'
import { Piece, Torn, Wordmark, type PieceSpec } from './pieces'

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

/** Longest the assembly waits for its images. */
const MAX_WAIT = 1500

/** The collage assembles and the name rises: the opening of the About page. */
export function Stage() {
  const mobile = useIsMobile()
  // with reduced motion the page opens already assembled
  const [entered, setEntered] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const root = useRef<HTMLElement>(null)
  const stage = mobile ? MOBILE_STAGE : DESKTOP_STAGE

  useEffect(() => {
    let cancelled = false
    const enter = () => !cancelled && setEntered(true)
    const images = [...(root.current?.querySelectorAll('img') ?? [])]
    void Promise.all(images.map((image) => image.decode().catch(() => undefined))).then(() => window.setTimeout(enter, 80))
    const cap = window.setTimeout(enter, MAX_WAIT)
    return () => {
      cancelled = true
      window.clearTimeout(cap)
    }
  }, [])

  return (
    <section ref={root} className="stage" data-state={entered ? 'in' : 'out'} aria-label="Danilo Ferreira, graphic designer">
      <div className="stage__top">
        <div className="stage__collage" style={{ '--stage-w': stage[0], '--stage-h': stage[1] } as CSSProperties} aria-hidden="true">
          {(mobile ? MOBILE : DESKTOP).map((spec, index) => (
            <Piece key={index} spec={spec} stage={stage} box={mobile ? 'min(110vw, 720px)' : '100vw'} />
          ))}
        </div>
      </div>

      <div className="stage__sheet grain">
        <Torn side="top" seed={11} />
        <Torn side="top" seed={11} tone="green" />
        <div className="stage__inner">
          <div className="stage__name">
            <Wordmark stacked={mobile} />
          </div>
          <div className="stage__info">
            <span className="stage__role">graphic designer</span>
            <span className="stage__place">São Paulo, Brazil — since 2023</span>
            <span className="stage__handle">{HANDLE}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
