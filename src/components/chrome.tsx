import { useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { art, HANDLE } from '../data'

export function scrollToContact() {
  const footer = document.getElementById('contact')
  if (!footer) return
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  footer.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  footer.focus({ preventScroll: true })
}

function DesktopLinks() {
  return (
    <>
      <NavLink to="/work" className="nav-pill">
        Work
      </NavLink>
      <NavLink to="/about" className="nav-pill">
        About
      </NavLink>
      <button type="button" className="nav-pill" onClick={scrollToContact}>
        Contact
      </button>
    </>
  )
}

export function Header({ home, mobile, onMenu }: { home: boolean; mobile: boolean; onMenu: () => void }) {
  const location = useLocation()
  const menuButton = (
    <button type="button" className="menu-button" onClick={onMenu} aria-haspopup="dialog" aria-label="Open menu">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 8h18M3 16h18" />
      </svg>
    </button>
  )

  if (home) {
    return mobile ? (
      <div className="floating-menu">{menuButton}</div>
    ) : (
      <nav className="floating-nav" aria-label="Main">
        <DesktopLinks />
      </nav>
    )
  }

  return (
    <header className="header" data-path={location.pathname}>
      <Link to="/" className="header__brand">
        {mobile ? <img src={art('wordmark-line')} width={190} height={19} alt="Danilo Ferreira — home" /> : 'Danilo Ferreira'}
      </Link>
      {mobile ? (
        menuButton
      ) : (
        <nav className="header__nav" aria-label="Main">
          <DesktopLinks />
        </nav>
      )}
    </header>
  )
}

/** Native modal dialog: focus is trapped, Escape closes it. */
export function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
    document.documentElement.classList.toggle('is-locked', open)
    return () => document.documentElement.classList.remove('is-locked')
  }, [open])

  return (
    <dialog ref={dialog} className="menu" onClose={onClose} aria-label="Menu">
      <div className="menu__bar">
        <img src={art('wordmark-line')} width={190} height={19} alt="Danilo Ferreira" />
        <button type="button" className="menu-button" onClick={onClose} aria-label="Close menu">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
      </div>
      <nav className="menu__links" aria-label="Main">
        {[
          ['/', 'Home'],
          ['/work', 'Work'],
          ['/about', 'About'],
          ['/contact', 'Contact'],
        ].map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'} onClick={onClose}>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="menu__foot">
        <span className="pill pill--cream pill--static">{HANDLE}</span>
        <p>Danilo Ferreira — graphic designer · São Paulo, Brazil</p>
      </div>
    </dialog>
  )
}

export function Footer({ onReplay }: { onReplay: () => void }) {
  return (
    <footer className="footer" id="contact" tabIndex={-1}>
      <div className="wrap">
        <h2 className="footer__title">Let’s talk</h2>
        <span className="pill pill--cream pill--static">{HANDLE}</span>
        <p className="footer__note">Preview — handle to be confirmed with the client.</p>
        <div className="footer__base">
          <span>Danilo Ferreira — graphic designer</span>
          <button type="button" className="text-button" onClick={onReplay}>
            Replay intro
          </button>
          <span>São Paulo, Brazil — since 2023</span>
        </div>
      </div>
    </footer>
  )
}
