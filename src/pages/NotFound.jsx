import { useEffect } from 'react'
import Btn from '../components/Btn.jsx'

export default function NotFound() {
  useEffect(() => { document.title = 'Page not found | Mint Glitz Auto Detailing' }, [])
  return (
    <section className="nf">
      <div className="container">
        <h1 className="h2">That page isn't here.</h1>
        <p>The link may be old, or the address may have a typo.</p>
        <Btn to="/">Back to the homepage</Btn>
      </div>
    </section>
  )
}
