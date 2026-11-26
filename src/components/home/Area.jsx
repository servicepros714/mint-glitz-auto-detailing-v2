import { SITE } from '../../config/site'
import { AreaChips } from '../LinkChips.jsx'

export default function Area() {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed`
  return (
    <section id="area" className="area">
      <div className="container area-grid">
        <div className="area-copy">
          <h2 className="h2">Based in {SITE.cityLine}</h2>
          <p>
            We detail at the address you enter when you book, so your car never has to leave the
            driveway. Start times run from 8:00 AM to 5:00 PM, seven days a week, at the same prices in every
            city below.
          </p>
          <AreaChips home />
          <p className="area-note">
            Not sure we cover your neighborhood? Call <a href={SITE.phoneHref}>{SITE.phoneDisplay}</a>.
          </p>
        </div>
        <div className="area-map">
          <iframe
            title={`Map of ${SITE.name}, ${SITE.cityLine}`}
            src={src}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  )
}
