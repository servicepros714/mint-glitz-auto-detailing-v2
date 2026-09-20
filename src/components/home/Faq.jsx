import { ChevronDown } from 'lucide-react'
import { SITE } from '../../config/site'

const ITEMS = [
  {
    q: 'Where do you detail my car?',
    a: 'At the address you enter when you book. You do not need to bring your car anywhere.',
  },
  {
    q: 'Which detail should I choose?',
    a: 'Basic Detail is a triple-stage vacuum, a full interior wipe-down and floor mat restoration. Premium Detail adds deep carpet cleaning, cloth and carpet extraction, full interior shampooing, interior windows and a UV-protectant coating.',
  },
  {
    q: 'Can I book just the exterior wash?',
    a: 'Yes. Exterior Wash is $50 on its own, or add it to Basic or Premium Detail when you book.',
  },
  {
    q: 'Do I have to pay when I book?',
    a: 'No. Pay online at checkout and take $15 off with code PREPAY, or choose pay later.',
  },
  {
    q: 'How do I change or cancel a booking?',
    a: `Call ${SITE.phoneDisplay} and have your booking ID handy.`,
  },
]

export default function Faq() {
  return (
    <section id="faq" className="faq">
      <div className="container faq-grid">
        <h2 className="h2 faq-title">Good to know</h2>
        <div className="faq-list">
          {ITEMS.map((item) => (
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
