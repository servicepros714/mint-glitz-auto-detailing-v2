import { useEffect } from 'react'
import Hero from '../components/home/Hero.jsx'
import Services from '../components/home/Services.jsx'
import Process from '../components/home/Process.jsx'
import Gallery from '../components/home/Gallery.jsx'
import Area from '../components/home/Area.jsx'
import Faq from '../components/home/Faq.jsx'
import FinalCta from '../components/home/FinalCta.jsx'

export default function Home() {
  useEffect(() => {
    document.title = 'Mint Glitz Auto Detailing | Mobile Car Detailing in Fullerton, CA'
  }, [])
  return (
    <>
      <Hero />
      <Services />
      <Process />
      <Gallery />
      <Area />
      <Faq />
      <FinalCta />
    </>
  )
}
