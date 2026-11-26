import Btn from '../components/Btn.jsx'
import { ServiceChips, AreaChips } from '../components/LinkChips.jsx'

// Prerendered as dist/404.html, which Cloudflare Pages serves (with a 404 status) for unknown URLs.
export default function NotFound() {
  return (
    <section className="nf">
      <div className="container">
        <h1 className="h2">That page isn't here.</h1>
        <p>The link may be old, or the address may have a typo. See our services and the areas we serve, or book a detail.</p>
        <ServiceChips home />
        <AreaChips />
        <div className="nf-actions">
          <Btn to="/">Back to the homepage</Btn>
          <Btn to="/book" variant="dark">Book online</Btn>
        </div>
      </div>
    </section>
  )
}
