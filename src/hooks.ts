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

/** which of the two Work pages was last open, so a project can lead back to it */
export const LAST_GALLERY = 'df-last-gallery'

// the title and description written in index.html belong to the Home
const SITE_TITLE = document.title
const description = document.querySelector('meta[name="description"]')
const SITE_DESCRIPTION = description?.getAttribute('content') ?? ''

/** what each page says about itself in the tab and in search results */
export function useTitle(title: string, summary?: string) {
  useEffect(() => {
    document.title = title === 'Home' ? SITE_TITLE : `${title} — Danilo Ferreira, graphic designer`
    description?.setAttribute('content', summary ? clip(summary) : SITE_DESCRIPTION)
  }, [title, summary])
}

/** a search snippet: about 155 characters, cut at a word */
function clip(text: string, limit = 155) {
  if (text.length <= limit) return text
  return `${text.slice(0, text.lastIndexOf(' ', limit - 1))}…`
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
