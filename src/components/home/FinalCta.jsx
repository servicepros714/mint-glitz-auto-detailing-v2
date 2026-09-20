import { Phone } from 'lucide-react'
import Btn from '../Btn.jsx'
import { SITE } from '../../config/site'

export default function FinalCta() {
  return (
    <section className="cta">
      <div className="container cta-inner">
        <h2 className="h2">Open times are on the calendar.</h2>
        <div className="cta-actions">
          <Btn to="/book" size="lg" variant="light">Book online</Btn>
          <Btn href={SITE.phoneHref} size="lg" variant="primary">
            <Phone size={20} aria-hidden="true" /> {SITE.phoneDisplay}
          </Btn>
        </div>
      </div>
    </section>
  )
}
