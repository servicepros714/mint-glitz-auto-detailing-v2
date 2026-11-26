import { Star } from 'lucide-react'
import { REVIEWS, GOOGLE_PROFILE_URL, GOOGLE_RATING } from '../../config/site'

// Real Google reviews. Renders nothing until REVIEWS in src/config/site.js has entries.
export default function Reviews() {
  if (!REVIEWS.length) return null
  return (
    <section id="reviews" className="rev">
      <div className="container">
        <header className="svc-head">
          <h2 className="h2">What customers say</h2>
          {GOOGLE_RATING && GOOGLE_PROFILE_URL && (
            <p>
              Rated {GOOGLE_RATING.value.toFixed(1)} from {GOOGLE_RATING.count} reviews on{' '}
              <a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer">Google</a>.
            </p>
          )}
        </header>
        <ul className="rev-grid">
          {REVIEWS.map((r) => (
            <li key={r.name} className="rev-card">
              <span className="rev-stars" aria-label="5 out of 5 stars">
                {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={16} fill="currentColor" aria-hidden="true" />)}
              </span>
              <blockquote>{r.text}</blockquote>
              <cite>{r.name} · Google review</cite>
            </li>
          ))}
        </ul>
        {GOOGLE_PROFILE_URL && (
          <p className="rev-more">
            <a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer">Read all {GOOGLE_RATING?.count || ''} reviews on Google</a>
          </p>
        )}
      </div>
    </section>
  )
}
