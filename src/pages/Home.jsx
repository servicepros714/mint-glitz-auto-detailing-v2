import Hero from '../components/home/Hero.jsx'
import Services from '../components/home/Services.jsx'
import Process from '../components/home/Process.jsx'
import Gallery from '../components/home/Gallery.jsx'
import Area from '../components/home/Area.jsx'
import Faq from '../components/home/Faq.jsx'
import Reviews from '../components/home/Reviews.jsx'
import FinalCta from '../components/home/FinalCta.jsx'

export default function Home() {
  return (
    <>
      <Hero />
      <Services />
      <Process />
      <Gallery />
      <Reviews />
      <Area />
      <Faq />
      <FinalCta />
    </>
  )
}
