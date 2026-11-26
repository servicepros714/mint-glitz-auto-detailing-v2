import { ChevronDown } from 'lucide-react'
import { FAQS as ITEMS } from '../../config/site'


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
