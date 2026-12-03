import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * One track at a time: starting another stops the first, and a track that ends
 * hands over to the next. `tracks` are file addresses; a missing one does nothing.
 */
export function useAlbumPlayer(tracks: (string | undefined)[]) {
  const [playing, setPlaying] = useState<number | null>(null)
  const audio = useRef<HTMLAudioElement | null>(null)
  const now = useRef<number | null>(null)

  const start = useCallback(
    (index: number) => {
      audio.current ??= new Audio()
      const player = audio.current
      const source = tracks[index]
      if (!source) return
      player.src = source
      // a track that ends hands over to the next one that has sound
      player.onended = () => {
        const next = tracks.map((_, step) => (index + step + 1) % tracks.length).find((at) => tracks[at])
        if (next === undefined || next === index) {
          now.current = null
          setPlaying(null)
        } else start(next)
      }
      now.current = index
      setPlaying(index)
      player.play().catch(() => {
        // a track replaced while it was still loading rejects too: only the current one may clear the state
        if (now.current !== index) return
        now.current = null
        setPlaying(null)
      })
    },
    [tracks],
  )

  const toggle = useCallback(
    (index: number) => {
      if (now.current === index) {
        audio.current?.pause()
        now.current = null
        setPlaying(null)
      } else start(index)
    },
    [start],
  )

  useEffect(() => {
    const player = audio
    return () => player.current?.pause()
  }, [])

  return { playing, toggle }
}
