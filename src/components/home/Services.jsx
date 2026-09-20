import { Check } from 'lucide-react'
import Btn from '../Btn.jsx'
import { SERVICES } from '../../config/site'

const [basic, premium, exterior] = SERVICES

function Features({ items }) {
  return (
    <ul className="svc-list">
      {items.map((f) => (
        <li key={f}>
          <Check size={18} strokeWidth={3} aria-hidden="true" />
          <span>{f}</span>
        </li>
      ))}
    </ul>
  )
}

export default function Services() {
  return (
    <section id="services" className="svc">
      <div className="container">
        <header className="svc-head">
          <h2 className="h2">Pick your detail</h2>
          <p>Choose Basic or Premium for the inside, then add an Exterior Wash if you want the outside done too.</p>
        </header>

        <div className="svc-boards">
          <article className="svc-card svc-card--basic">
            <div className="svc-top">
              <h3>{basic.name}</h3>
              <p className="svc-price"><span>${basic.price}</span></p>
            </div>
            <p className="svc-blurb">{basic.blurb}</p>
            <Features items={basic.features} />
          </article>

          <article className="svc-card svc-card--premium">
            <div className="svc-top">
              <h3>{premium.name}</h3>
              <p className="svc-price"><span>${premium.price}</span></p>
            </div>
            <p className="svc-blurb">{premium.blurb}</p>
            <Features items={premium.features} />
          </article>
        </div>

        <article className="svc-addon">
          <div className="svc-addon-head">
            <h3>{exterior.name}</h3>
            <p className="svc-addon-price">+${exterior.price}</p>
            <p>{exterior.blurb}</p>
          </div>
          <ul className="svc-addon-list">
            {exterior.features.map((f) => (
              <li key={f}>
                <Check size={18} strokeWidth={3} aria-hidden="true" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </article>

        <div className="svc-cta">
          <Btn to="/book" size="lg">Book now</Btn>
        </div>
      </div>
    </section>
  )
}
