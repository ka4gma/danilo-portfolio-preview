import { useEffect, useRef } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { art } from '../data'
import { Instagram } from './pieces'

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

/** Two lines that cross into a close mark inside the open menu. */
function Burger() {
  return (
    <span className="burger" aria-hidden="true">
      <i />
      <i />
    </span>
  )
}

export function Header({ home, mobile, onMenu }: { home: boolean; mobile: boolean; onMenu: () => void }) {
  const location = useLocation()
  const menuButton = (
    <button type="button" className="menu-button" onClick={onMenu} aria-haspopup="dialog" aria-label="Open menu">
      <Burger />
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

/** Native modal dialog: focus is trapped, Escape closes it. A plain full screen with the pages in the middle. */
export function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) {
      element.showModal()
      close.current?.focus()
    }
    if (!open && element.open) element.close()
    document.documentElement.classList.toggle('is-locked', open)
    return () => document.documentElement.classList.remove('is-locked')
  }, [open])

  return (
    <dialog ref={dialog} className="menu" onClose={onClose} aria-label="Menu">
      <div className="menu__bar">
        <Link to="/" className="menu__brand" onClick={onClose}>
          <img src={art('wordmark-line')} width={190} height={19} alt="Danilo Ferreira — home" />
        </Link>
        <button ref={close} type="button" className="menu-button" onClick={onClose} aria-label="Close menu">
          <Burger />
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
    </dialog>
  )
}

export function Footer() {
  return (
    <footer className="footer" id="contact" tabIndex={-1}>
      <div className="wrap">
        <h2 className="footer__title">Let’s talk</h2>
        <Instagram className="pill pill--cream pill--large" />
        <div className="footer__base">
          <span>Danilo Ferreira — graphic designer</span>
          <span>São Paulo, Brazil — since 2023</span>
        </div>
      </div>
    </footer>
  )
}
