import SplitPhoto from '../SplitPhoto.jsx'

export default function Gallery() {
  return (
    <section id="gallery" className="gal">
      <div className="container">
        <header className="gal-head">
          <h2 className="h2">Recent work</h2>
          <p>Before and after shots from recent jobs.</p>
        </header>

        <div className="gal-grid">
          <SplitPhoto
            className="gal-camaro"
            left="/images/camaro-before.webp"
            right="/images/camaro-after.webp"
            altLeft="Blue sports coupe with dull, spotted paint before a wash"
            altRight="The same blue coupe with glossy paint after a wash"
            labels={['Before', 'After']}
            cut={56}
            skew={14}
          />
          <SplitPhoto
            className="gal-interior"
            left="/images/interior-before.webp"
            right="/images/interior-after.webp"
            altLeft="Rear floor covered in trash and crumbs before interior detailing"
            altRight="Clean rear floor mats and seats after interior detailing"
            labels={['Before', 'After']}
            cut={58}
            skew={7}
            objectPosition="50% 60%"
          />
          <SplitPhoto
            className="gal-gmc"
            left="/images/gmc-foam.webp"
            right="/images/gmc-finish.webp"
            altLeft="White GMC Sierra pickup covered in wash foam"
            altRight="White GMC Sierra pickup rinsed and finished"
            labels={['Foam', 'Finish']}
            cut={54}
            skew={14}
          />
          <SplitPhoto
            className="gal-bmw"
            left="/images/bmw-foam.webp"
            right="/images/bmw-finish.webp"
            altLeft="Gray BMW sedan covered in wash foam"
            altRight="Gray BMW sedan rinsed and finished"
            labels={['Foam', 'Finish']}
            cut={54}
            skew={14}
          />
        </div>
      </div>
    </section>
  )
}
