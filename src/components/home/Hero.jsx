import { MapPin, Phone } from 'lucide-react'
import Btn from '../Btn.jsx'
import BeforeAfter from '../BeforeAfter.jsx'
import { SITE, SERVICES } from '../../config/site'

export default function Hero() {
  return (
    <section id="hero" className="hero">
      <div className="hero-slab" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <h1 className="hero-place">
            <MapPin size={18} aria-hidden="true" />
            Mobile auto detailing in {SITE.cityLine}
          </h1>
          <p className="hero-title">
            <span className="hero-line">Your car,</span>
            <span className="hero-line hero-line--violet">back to mint.</span>
          </p>
          <p className="hero-lede">
            Interior details and hand-washed exteriors, done where your car is parked, with our own water and power.
            Pick a service, pick a time, and pay now to save $15 or pay later.
          </p>
          <div className="hero-actions">
            <Btn to="/book" size="lg">Book online</Btn>
            <Btn href={SITE.phoneHref} variant="dark" size="lg">
              <Phone size={20} aria-hidden="true" /> {SITE.phoneDisplay}
            </Btn>
          </div>
          <ul className="hero-rates" aria-label="Starting prices">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <span>{s.name}</span>
                <b>{s.addon ? '+' : ''}${s.price}</b>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero-media">
          <div className="hero-frame">
            <BeforeAfter
              before="/images/interior-before.webp"
              after="/images/interior-after.webp"
              alt="Rear seat of an SUV covered in trash and crumbs before detailing, and spotless after"
              objectPosition="50% 58%"
              sweep
              priority
              labels={['Before', 'After']}
            />
          </div>
          <p className="hero-hint">Drag the handle to compare.</p>
        </div>
      </div>
    </section>
  )
}
