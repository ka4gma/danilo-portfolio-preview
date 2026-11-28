import { useEffect, useState } from 'react'

export function useMedia(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setMatches(list.matches)
    update()
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])
  return matches
}

/** Below this width the mobile compositions are used. */
export const useIsMobile = () => useMedia('(max-width: 899px)')

export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} — Danilo Ferreira (preview)`
  }, [title])
}

export function readSession(key: string) {
  try {
    return window.sessionStorage.getItem(key)
  } catch {
    return null
  }
}

export function writeSession(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value)
  } catch {
    /* private mode: state just does not persist */
  }
}
