import { useCallback, useEffect, useRef, useState } from 'react'
import { asset } from '../data'

/** The client's logo animation, cut where "acima.co" finishes writing. */
const MOTION = asset('motion/logo-intro.mp4')
const MOTION_END = asset('motion/logo-intro-end.webp')

const HOLD = 300 // rest on the finished logo
const STALL = 2500 // video that has not started by now is replaced by its last frame
const STILL_TIME = 1500
const MAX_LOAD = 7000
const EXIT_TIME = 600
const BLACK_LEADER = 0.04 // seconds of black at the head of the clip

/** Preloader: only the logo, then the Home. */
export function Intro({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false)
  /** autoplay refused, video missing or too slow: show the finished logo instead */
  const [still, setStill] = useState(false)
  const [played, setPlayed] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)

  // Never hold the visitor behind the intro.
  useEffect(() => {
    const cap = window.setTimeout(() => setLeaving(true), MAX_LOAD)
    return () => window.clearTimeout(cap)
  }, [])

  useEffect(() => {
    const element = video.current
    if (!element) return
    let active = true
    element.muted = true
    // The clip opens on one pure-black frame (0–0.04 s). Browsers paint that frame as soon as
    // it decodes and keep it up until playback moves, so a slow start showed a black square.
    // Keep the video invisible (the green backdrop shows through) until a later frame is on screen.
    const reveal = () => {
      if (element.currentTime > BLACK_LEADER) element.dataset.lit = ''
      else watch()
    }
    const watch = () => {
      if (!active) return
      if (typeof element.requestVideoFrameCallback === 'function') element.requestVideoFrameCallback(reveal)
      else element.addEventListener('timeupdate', reveal, { once: true })
    }
    watch()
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
    if (!played) return
    const timer = window.setTimeout(() => setLeaving(true), HOLD)
    return () => window.clearTimeout(timer)
  }, [played])

  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(onDone, EXIT_TIME)
    return () => window.clearTimeout(timer)
  }, [leaving, onDone])

  const close = useCallback(() => onDone(), [onDone])

  useEffect(() => {
    root.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close])

  return (
    <div ref={root} className="intro" data-phase={leaving ? 'exit' : 'load'} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Introduction">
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

    </div>
  )
}
