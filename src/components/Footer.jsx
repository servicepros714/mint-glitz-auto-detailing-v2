import { Link, useLocation } from 'react-router-dom'
import { Phone, MapPin } from 'lucide-react'
import { SITE } from '../config/site'

const BOOKING_ROUTES = ['/book', '/checkout', '/confirmation']

export default function Footer() {
  const { pathname } = useLocation()
  const year = new Date().getFullYear()
  const compact = BOOKING_ROUTES.some((p) => pathname.startsWith(p))

  if (compact) {
    return (
      <footer className="ftc">
        <div className="container ftc-row">
          <a href={SITE.phoneHref}><Phone size={16} aria-hidden="true" /> {SITE.phoneDisplay}</a>
          <span>&copy; {year} {SITE.name}</span>
        </div>
      </footer>
    )
  }

  return (
    <footer className="ft">
      <div className="ft-band" aria-hidden="true" />
      <div className="container ft-main">
        <div className="ft-call">
          <p className="ft-call-label">Questions before you book?</p>
          <a className="ft-phone" href={SITE.phoneHref}>{SITE.phoneDisplay}</a>
          <p className="ft-place"><MapPin size={18} aria-hidden="true" /> {SITE.cityLine}</p>
        </div>
        <nav className="ft-links" aria-label="Footer">
          <a href="/#services">Services</a>
          <a href="/#process">How it works</a>
          <a href="/#gallery">Our work</a>
          <a href="/#faq">FAQ</a>
          <Link to="/book">Book online</Link>
        </nav>
      </div>
      <div className="ft-mark" aria-hidden="true">MINT GLITZ</div>
      <div className="container ft-legal">
        <span>&copy; {year} {SITE.name}. All rights reserved.</span>
      </div>
    </footer>
  )
}
