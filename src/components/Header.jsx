import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, Phone } from 'lucide-react'
import { SITE } from '../config/site'
import Btn from './Btn.jsx'

const LINKS = [
  { id: 'services', label: 'Services' },
  { id: 'process', label: 'How it works' },
  { id: 'gallery', label: 'Our work' },
  { id: 'area', label: 'Service area' },
  { id: 'faq', label: 'FAQ' },
]

function AnchorLink({ id, children, onNavigate }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const go = (e) => {
    e.preventDefault()
    onNavigate?.()
    if (pathname === '/') {
      // Wait a frame so the mobile menu has released the scroll lock.
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
    } else {
      navigate({ pathname: '/', hash: `#${id}` })
    }
  }
  return <a href={`/#${id}`} onClick={go}>{children}</a>
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const { pathname, hash } = useLocation()

  useEffect(() => { setOpen(false) }, [pathname, hash])

  useEffect(() => {
    document.body.classList.toggle('no-scroll', open)
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.classList.remove('no-scroll')
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className="hdr">
      <a className="skip" href="#main">Skip to content</a>
      <div className="container hdr-bar">
        <Link to="/" className="hdr-brand" aria-label={`${SITE.name} home`}>
          <img src="/images/logo-560.webp" width="560" height="545" alt="" />
        </Link>

        <nav className="hdr-nav" aria-label="Primary">
          {LINKS.map((l) => (
            <AnchorLink key={l.id} id={l.id}>{l.label}</AnchorLink>
          ))}
        </nav>

        <div className="hdr-cta">
          <a className="hdr-phone" href={SITE.phoneHref}>
            <Phone size={18} aria-hidden="true" />
            {SITE.phoneDisplay}
          </a>
          <Btn to="/book" size="sm">Book online</Btn>
        </div>

        <button
          type="button"
          className="hdr-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          <span>{open ? 'Close' : 'Menu'}</span>
        </button>
      </div>

      <div id="mobile-menu" className={`menu${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <nav className="menu-links" aria-label="Mobile">
          {LINKS.map((l) => (
            <AnchorLink key={l.id} id={l.id} onNavigate={() => setOpen(false)}>{l.label}</AnchorLink>
          ))}
        </nav>
        <div className="menu-actions">
          <Btn href={SITE.phoneHref} variant="light" size="lg" tabIndex={open ? 0 : -1}>
            <Phone size={20} aria-hidden="true" /> Call Now
          </Btn>
          <Btn to="/book" variant="primary" size="lg" tabIndex={open ? 0 : -1}>Book Online</Btn>
        </div>
      </div>
    </header>
  )
}
