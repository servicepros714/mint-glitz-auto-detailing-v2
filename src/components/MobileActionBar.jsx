import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Phone } from 'lucide-react'
import { SITE } from '../config/site'

const HIDDEN_ON = ['/book', '/checkout', '/confirmation']

/** Call Now + Book Online. Slides up after the visitor scrolls past the hero. Mobile only (CSS). */
export default function MobileActionBar() {
  const { pathname } = useLocation()
  const [visible, setVisible] = useState(false)
  const hidden = HIDDEN_ON.some((p) => pathname.startsWith(p))

  useEffect(() => {
    const onScroll = () => {
      const hero = document.getElementById('hero')
      const threshold = hero ? hero.offsetHeight - 120 : 240
      setVisible(window.scrollY > threshold)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  if (hidden) return null

  return (
    <div className={`abar${visible ? ' is-visible' : ''}`} role="region" aria-label="Quick actions">
      <a className="btn btn--light btn--lg" href={SITE.phoneHref}>
        <Phone size={20} aria-hidden="true" /> Call Now
      </a>
      <Link className="btn btn--primary btn--lg" to="/book">Book Online</Link>
    </div>
  )
}
