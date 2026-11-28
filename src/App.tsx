import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { Outlet, ScrollRestoration, useLocation, useNavigate } from 'react-router'
import { Footer, Header, Menu } from './components/chrome'
import { Intro } from './components/Intro'
import { readSession, useIsMobile, writeSession } from './hooks'

const SEEN = 'df-intro-seen'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const mobile = useIsMobile()
  const [menuOpen, setMenuOpen] = useState(false)
  // The intro plays once per session, only when the visit starts on Home.
  const [intro, setIntro] = useState(() => {
    const forced = window.location.href.includes('?intro')
    return forced || (location.pathname === '/' && !readSession(SEEN) && !reducedMotion())
  })

  const finishIntro = useCallback(() => {
    writeSession(SEEN, '1')
    setIntro(false)
    window.requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }))
  }, [])

  const replay = useCallback(() => {
    navigate('/')
    window.scrollTo(0, 0)
    setIntro(true)
  }, [navigate])

  useEffect(() => setMenuOpen(false), [location.pathname])
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('is-intro', intro)
  }, [intro])

  const home = location.pathname === '/'
  const contact = location.pathname === '/contact'

  return (
    <>
      <div inert={intro}>
        <a
          className="skip-link"
          href="#main"
          onClick={(event) => {
            event.preventDefault()
            document.getElementById('main')?.focus()
          }}
        >
          Skip to content
        </a>
        <Header home={home} mobile={mobile} onMenu={() => setMenuOpen(true)} />
        <main id="main" tabIndex={-1} className="page" key={location.pathname}>
          <Outlet />
        </main>
        {!contact && <Footer onReplay={replay} />}
        <Menu open={menuOpen} onClose={() => setMenuOpen(false)} />
      </div>
      {intro && <Intro onDone={finishIntro} />}
      {/* Returning to a gallery restores where you were; other pages start at the top. */}
      {/* Typed addresses all share the key "default", so those are keyed by path too. */}
      <ScrollRestoration
        getKey={(place) => (place.pathname === '/work' || place.key === 'default' ? place.pathname + place.search : place.key)}
      />
    </>
  )
}
