import { Link } from 'react-router-dom'
import { Check, ChevronDown, MapPin, Phone } from 'lucide-react'
import Btn from '../components/Btn.jsx'
import Services from '../components/home/Services.jsx'
import FinalCta from '../components/home/FinalCta.jsx'
import { ServiceChips, AreaChips } from '../components/LinkChips.jsx'
import { SITE, SERVICES } from '../config/site'

// One template for every SEO landing page in src/lib/pages.js.

const basic = SERVICES.find((s) => s.id === 'basic')
const premium = SERVICES.find((s) => s.id === 'premium')
const exterior = SERVICES.find((s) => s.id === 'exterior')

// Hero price card: the Premium Detail, or 'combo' = Premium + Exterior Wash.
// The Exterior Wash is never shown as a product on its own.
function PriceCard({ page }) {
  const combo = page.card === 'combo'
  const name = combo ? `${premium.name} + ${exterior.name}` : premium.name
  const price = combo ? premium.price + exterior.price : premium.price
  const items = combo
    ? ['Everything in the Premium Detail', 'Full interior shampooing', 'Cloth & carpet extraction', 'Hand-washed exterior', 'Detailed rim cleaning', 'Spot-free hand drying']
    : premium.features
  return (
    <aside className="lp-card" aria-label={name}>
      <div className="lp-card-top">
        <div>
          <h2 className="lp-card-name">{name}</h2>
          <p>About {premium.duration}{combo ? ' plus the wash' : ''}.</p>
        </div>
        <p className="lp-card-price">${price}</p>
      </div>
      <ul className="svc-list">
        {items.map((f) => <li key={f}><Check size={18} strokeWidth={3} aria-hidden="true" /><span>{f}</span></li>)}
      </ul>
      <Btn to={combo ? '/book?service=premium&exterior=1' : '/book?service=premium'} className="lp-card-btn">Book this detail</Btn>
      <p className="lp-card-note">
        {combo
          ? `Or the ${basic.name} + wash for $${basic.price + exterior.price}, or a detail alone from $${basic.price}.`
          : `Or the ${basic.name} for $${basic.price}. Prepay with code PREPAY to save $15.`}
      </p>
    </aside>
  )
}

// Place pages: local streets + map.
function Local({ page }) {
  return (
    <section className="area">
      <div className="container area-grid">
        <div className="area-copy">
          <h2 className="h2">Where we work in {page.city}</h2>
          <p>We come to homes and workplaces across {page.city}. Not sure about your address? Call <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>.</p>
          <ul className="area-chips">
            {page.areas.map((a) => <li key={a}><MapPin size={13} aria-hidden="true" /> {a.replace(/^the /, '')}</li>)}
          </ul>
        </div>
        <div className="area-map">
          <iframe
            title={`Map of ${page.mapQuery}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(page.mapQuery)}&z=13&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  )
}

function FaqList({ items, title }) {
  return (
    <section className="faq">
      <div className="container faq-grid">
        <div className="faq-title">
          <h2 className="h2">{title}</h2>
          <p className="lp-faq-call">Anything else? Call <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>.</p>
        </div>
        <div className="faq-list">
          {items.map((item) => (
            <details key={item.q} className="faq-item">
              <summary>
                <span>{item.q}</span>
                <ChevronDown size={22} aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Landing({ page }) {
  const { intro } = page
  return (
    <>
      <section className="hero lp-hero">
        <div className="container lp-grid">
          <div>
            <nav className="lp-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.nav}</span>
            </nav>
            <p className="hero-place"><MapPin size={18} aria-hidden="true" /> {page.eyebrow}</p>
            <h1 className="lp-title">{page.h1}</h1>
            <p className="hero-lede">{page.lede}</p>
            <div className="hero-actions">
              <Btn to={`/book?service=${page.pkg}`} size="lg">Book your detail</Btn>
              <Btn href={SITE.phoneHref} variant="dark" size="lg"><Phone size={20} aria-hidden="true" /> {SITE.phoneDisplay}</Btn>
            </div>
            <ul className="lp-facts">
              {page.facts.map((f) => <li key={f}><Check size={16} strokeWidth={3} aria-hidden="true" /> {f}</li>)}
            </ul>
          </div>
          <PriceCard page={page} />
        </div>
      </section>

      <section className="lp-intro">
        <div className="container lp-intro-grid">
          <div>
            <h2 className="h2">{intro.h2}</h2>
            {intro.paras.map((p) => <p key={p} className="lp-p">{p}</p>)}
          </div>
          <figure className="lp-photo">
            <img src={page.photo.src} alt={page.photo.alt} loading="lazy" />
          </figure>
        </div>
      </section>

      <section className="proc lp-points">
        <div className="container">
          <h2 className="h2 proc-title">{page.pointsTitle}</h2>
          <ul className="lp-points-grid">
            {page.points.map((pt) => (
              <li key={pt.title}>
                <h3>{pt.title}</h3>
                <p>{pt.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Services title="Every price, posted" showLinks={false} />

      {page.isCity && <Local page={page} />}

      <FaqList items={page.faqs} title={page.isCity ? `${page.city} questions` : 'Good to know'} />

      <section className="lp-related" aria-label="More from Mint Glitz Auto Detailing">
        <div className="container">
          <h2 className="lp-related-title">More detailing services</h2>
          <ServiceChips exclude={page.path} home />
          <h2 className="lp-related-title">Areas we serve</h2>
          <AreaChips exclude={page.path} home />
        </div>
      </section>

      <FinalCta />
    </>
  )
}
