// ---------------------------------------------------------------------------
// SEO landing pages. One template renders all of them (src/pages/Landing.jsx);
// head tags and schema come from src/lib/seo.js.
//
// Home targets "Mobile Auto Detailing Fullerton" (the Google profile is at 400 W Orangethorpe Ave,
// Fullerton). Sister sites already have pages for Fullerton and these cities (Legacy:
// /car-detailing-fullerton-ca, -brea-ca, -placentia-ca, -la-mirada-ca, -buena-park-ca; Luxorade:
// /mobile-detailing-<city>-ca; Ice Cold and Hard Hitters: Cypress), so Mint Glitz uses its own slugs
// (<service>-fullerton and /auto-detailing-<place>-ca), its own streets and landmarks, and its own copy.
//
// Facts: prices, package contents and job times are in src/config/site.js. Same prices and hours in
// every city. The Exterior Wash is never sold alone. Only confirmed facts (see site.js).
// ---------------------------------------------------------------------------

const BRANDS = ['Mint Glitz Auto Detailing', 'Mint Glitz Detailing', 'Mint Glitz']

// Longest title that fits in 60 chars (counting '&' as the escaped '&amp;').
export function fitTitle(keyword, place, region = 'CA') {
  const options = [
    ...BRANDS.map((b) => `${keyword} ${place}, ${region} | ${b}`),
    ...BRANDS.map((b) => `${keyword} ${place} | ${b}`),
  ]
  const len = (t) => t.replace(/&/g, '&amp;').length
  return options.find((t) => len(t) <= 60) || options[options.length - 1]
}

export const HOME_CITY = 'Fullerton'

// Schema offers: only what a customer can book. The wash never appears alone.
const DETAIL_OFFERS = [
  ['Basic Detail', 150],
  ['Premium Detail', 200],
  ['Basic Detail + Exterior Wash', 200],
  ['Premium Detail + Exterior Wash', 250],
]
const PREMIUM_OFFERS = [
  ['Premium Detail', 200],
  ['Premium Detail + Exterior Wash', 250],
]
const WASH_OFFERS = [
  ['Basic Detail + Exterior Wash', 200],
  ['Premium Detail + Exterior Wash', 250],
]

const PHOTO = {
  interior: { src: '/images/interior-after.webp', alt: 'Clean rear floor mats and seats after an interior detail' },
  interiorBefore: { src: '/images/interior-before.webp', alt: 'Rear floor covered in trash and crumbs before an interior detail' },
  bmw: { src: '/images/bmw-finish.webp', alt: 'Gray BMW sedan rinsed and finished after a hand wash' },
  bmwFoam: { src: '/images/bmw-foam.webp', alt: 'Gray BMW sedan covered in wash foam' },
  gmc: { src: '/images/gmc-finish.webp', alt: 'White GMC Sierra pickup finished after a wash' },
  gmcFoam: { src: '/images/gmc-foam.webp', alt: 'White GMC Sierra pickup covered in wash foam' },
  camaro: { src: '/images/camaro-after.webp', alt: 'Blue coupe with glossy paint after a wash' },
}

const FAQ_TIME = { q: 'How long does it take?', a: 'A Basic Detail usually takes 2 to 3 hours and a Premium Detail 4 to 5 hours.' }
const FAQ_WASH = { q: 'Can I book only the exterior wash?', a: 'No. The Exterior Wash is a $50 add-on to the Basic or Premium Detail.' }
const FAQ_WATER = { q: 'Do you need my hose or an outlet?', a: 'No. We are self-contained and bring our own water and power.' }
const FAQ_PAY = { q: 'Do I pay now or later?', a: 'Either. Prepay online with code PREPAY to save $15, or reserve your time and pay after the detail.' }
const FAQ_GUARANTEE = { q: 'What if something is missed?', a: 'Tell us. Every detail is backed by our satisfaction guarantee, and we will make it right.' }
const FAQ_HOURS = { q: 'Which days can I book?', a: 'Every day, with start times from 8 AM to 5 PM. Same-day bookings need at least 4 hours’ notice.' }

export const SERVICE_PAGES = [
  {
    path: '/interior-auto-detailing-fullerton',
    nav: 'Interior auto detailing',
    city: HOME_CITY,
    title: fitTitle('Interior Auto Detailing', HOME_CITY),
    description: 'Interior auto detailing in Fullerton, CA at your home or work: Basic Detail $150 (2–3 hours) or Premium $200 with shampoo. Own water and power.',
    eyebrow: 'Interior detailing · Fullerton, CA',
    h1: 'Interior auto detailing in Fullerton',
    lede: 'Wrappers under the seats, crumbs in the cup holders, dust on every vent. We take the cabin back to clean while the car stays where it is parked.',
    facts: ['From $150', 'Own water & power', 'Every day 8–5'],
    card: 'premium',
    pkg: 'basic',
    photo: PHOTO.interior,
    intro: {
      h2: 'Basic or Premium, inside',
      paras: [
        'Both details start with triple-stage vacuuming: three passes for the carpet, the seat rails and the corners around the console.',
        'The Basic Detail ($150, about 2 to 3 hours) adds a complete interior surface wipe-down and cleans and restores the floor mats.',
        'The Premium Detail ($200, about 4 to 5 hours) adds a cabin application, dust elimination, interior windows, deep carpet cleaning, cloth and carpet extraction, full interior shampooing and a UV-protectant coating.',
      ],
    },
    pointsTitle: 'Why Fullerton drivers book Mint Glitz',
    points: [
      { title: 'Where the car is parked', text: 'Home, office or apartment lot. No drop-off.' },
      { title: 'Self-contained', text: 'We bring our own water and power.' },
      { title: 'Satisfaction guarantee', text: 'If something is not right, we will make it right.' },
    ],
    faqs: [
      { q: 'Basic or Premium?', a: 'Basic is a thorough clean for a daily driver. Choose Premium when the carpet or cloth seats need extraction and shampoo.' },
      FAQ_TIME,
      FAQ_WATER,
      FAQ_PAY,
      FAQ_GUARANTEE,
    ],
    service: { type: 'Interior auto detailing', offers: DETAIL_OFFERS },
  },
  {
    path: '/car-upholstery-shampoo-fullerton',
    nav: 'Upholstery shampoo',
    city: HOME_CITY,
    title: fitTitle('Car Upholstery Shampoo', HOME_CITY),
    description: 'Car upholstery and carpet shampoo with extraction in Fullerton, CA, part of the $200 Premium Detail (4–5 hours). Mobile, every day 8–5.',
    eyebrow: 'Shampoo & extraction · Fullerton, CA',
    h1: 'Car upholstery shampoo in Fullerton',
    lede: 'Spilled coffee, juice boxes and muddy shoes soak into cloth seats and carpet. Shampoo and extraction pull it back out.',
    facts: ['$200 Premium', 'About 4–5 hours', 'Own water & power'],
    card: 'premium',
    pkg: 'premium',
    photo: PHOTO.interiorBefore,
    intro: {
      h2: 'How the shampoo works',
      paras: [
        'Upholstery and carpet shampoo is part of the Premium Detail. The cabin gets three vacuum passes first, so loose debris is gone before any shampoo goes on.',
        'Cloth seats and carpet are shampooed and then extracted, which rinses the fibers and pulls the dirty water back out. Deep carpet cleaning, interior windows, dust elimination and a UV-protectant coating complete the cabin.',
        'Most everyday spills and stains come out. Old set-in stains, ink or dye transfer may lighten rather than disappear.',
      ],
    },
    pointsTitle: 'Good to know',
    points: [
      { title: 'Part of Premium', text: 'Shampoo and extraction come with the $200 Premium Detail.' },
      { title: '4 to 5 hours', text: 'The usual time for a Premium Detail.' },
      { title: 'Add the outside', text: 'The $50 Exterior Wash makes it $250 inside and out.' },
    ],
    faqs: [
      { q: 'Is shampoo in the Basic Detail?', a: 'No. Shampoo and extraction come with the Premium Detail ($200). The Basic Detail is vacuuming, a full wipe-down and floor mats.' },
      { q: 'Will every stain come out?', a: 'Most everyday stains do. Old set-in stains, ink or dye transfer may only lighten.' },
      FAQ_TIME,
      FAQ_WATER,
      FAQ_GUARANTEE,
    ],
    service: { type: 'Car upholstery and carpet shampoo', offers: PREMIUM_OFFERS },
  },
  {
    path: '/interior-and-exterior-detailing-fullerton',
    nav: 'Interior & exterior',
    city: HOME_CITY,
    title: fitTitle('Interior & Exterior Detailing', HOME_CITY),
    description: 'Interior and exterior car detailing in Fullerton, CA: $150 or $200 interior plus the $50 hand wash add-on. Mobile, own water and power.',
    eyebrow: 'Inside & out · Fullerton, CA',
    h1: 'Interior & exterior detailing in Fullerton',
    lede: 'One visit for the whole car. We detail the interior, then foam, hand wash and hand dry the outside right where it is parked.',
    facts: ['From $200', 'Hand wash & dry', 'Own water & power'],
    card: 'combo',
    pkg: 'premium',
    photo: PHOTO.gmcFoam,
    intro: {
      h2: 'Interior first, then the wash',
      paras: [
        'The Exterior Wash is an add-on, so an inside-and-out visit starts with the Basic Detail ($150) or the Premium Detail ($200).',
        'For $50 more we hand wash the exterior, clean the rims in detail, scrub and degrease the tires, wipe the door jambs and panels, apply tire shine and hand dry the paint so it dries without spots.',
        'That makes $200 with the Basic Detail or $250 with the Premium Detail. We bring our own water and power.',
      ],
    },
    pointsTitle: 'The whole car, one visit',
    points: [
      { title: 'Washed by hand', text: 'Foam, hand wash, detailed rims and a spot-free hand dry.' },
      { title: 'Self-contained', text: 'Our own water and power at your address.' },
      { title: '$15 off online', text: 'Use code PREPAY at checkout, or pay after the detail.' },
    ],
    faqs: [
      { q: 'How much is inside and out?', a: '$200 for the Basic Detail with the Exterior Wash, or $250 for the Premium Detail with the Exterior Wash.' },
      FAQ_WASH,
      FAQ_WATER,
      FAQ_PAY,
      FAQ_HOURS,
    ],
    service: { type: 'Interior and exterior car detailing', offers: WASH_OFFERS },
  },
  {
    path: '/auto-detailing-prices-fullerton',
    nav: 'Detailing prices',
    city: HOME_CITY,
    title: fitTitle('Auto Detailing Prices', HOME_CITY),
    description: 'Auto detailing prices in Fullerton, CA: Basic Detail $150, Premium Detail $200, Exterior Wash add-on $50. Same price in every nearby city.',
    eyebrow: 'Prices · Fullerton, CA',
    h1: 'Auto detailing prices in Fullerton',
    lede: 'Two details and one add-on, each with a flat price. Here is what every package includes and about how long it takes.',
    facts: ['Basic $150', 'Premium $200', 'Wash add-on $50'],
    card: 'premium',
    pkg: 'premium',
    photo: PHOTO.bmw,
    intro: {
      h2: 'Every price, in full',
      paras: [
        'Basic Detail, $150, about 2 to 3 hours: triple-stage vacuuming for deep debris removal, a complete interior surface wipe-down, and floor mats cleaned and restored.',
        'Premium Detail, $200, about 4 to 5 hours: triple-stage vacuuming, cabin application, dust elimination, interior windows, deep carpet cleaning, cloth and carpet extraction, full interior shampooing and a UV-protectant coating.',
        'Exterior Wash, +$50 on either detail: hand wash, detailed rims, tire scrub and degrease, door jambs and panels, tire shine and a spot-free hand dry. Code PREPAY takes $15 off online.',
      ],
    },
    pointsTitle: 'No surprises',
    points: [
      { title: 'Same price nearby', text: 'Fullerton and every city we serve pay the same.' },
      { title: 'We come to you', text: 'The price includes coming to your address.' },
      { title: 'Pay now or later', text: 'Prepay online for $15 off, or pay after the detail.' },
    ],
    faqs: [
      { q: 'What is the most complete visit?', a: 'The Premium Detail with the Exterior Wash: $250, or $235 if you prepay online with code PREPAY.' },
      { q: 'Do nearby cities cost more?', a: 'No. Prices are the same in Fullerton and every city we serve.' },
      FAQ_TIME,
      FAQ_WASH,
      FAQ_GUARANTEE,
    ],
    service: { type: 'Auto detailing', offers: DETAIL_OFFERS },
  },
]

// Place pages: same packages, prices and hours; local wording.
function placePage({ slug, place, areas, lede, paras, photo, faq, point }) {
  return {
    path: `/auto-detailing-${slug}-ca`,
    nav: place,
    city: place,
    schemaCity: place,
    isCity: true,
    title: fitTitle('Auto Detailing', place),
    description: `Mobile auto detailing in ${place}, CA: Basic Detail $150, Premium Detail $200 with shampoo, +$50 hand wash. Own water and power, every day 8–5.`,
    eyebrow: `Mobile auto detailing · ${place}, CA`,
    h1: `Auto detailing in ${place}`,
    lede,
    facts: ['From $150', 'Same price as Fullerton', 'Every day 8–5'],
    card: 'premium',
    pkg: 'premium',
    photo,
    areas,
    mapQuery: `${place}, CA`,
    intro: { h2: `Mint Glitz in ${place}`, paras },
    pointsTitle: `Booking a detail in ${place}`,
    points: [
      { title: 'Same price as Fullerton', text: `No extra charge to come to ${place}.` },
      point,
      { title: 'Satisfaction guarantee', text: 'If something is not right, we will make it right.' },
    ],
    faqs: [faq, FAQ_TIME, FAQ_WATER, FAQ_PAY, FAQ_HOURS],
    service: { type: 'Mobile auto detailing', offers: DETAIL_OFFERS },
  }
}

export const CITY_PAGES = [
  placePage({
    slug: 'brea',
    place: 'Brea',
    areas: ['Brea Sports Park', 'Central Avenue', 'Valencia Avenue', 'Berry Street'],
    lede: 'Brea is just north of Fullerton. We detail cars at homes and workplaces all over town, seven days a week.',
    paras: [
      'We come to Brea homes near Brea Sports Park and along Central Avenue, Valencia Avenue and Berry Street.',
      'Book the $150 Basic Detail for a thorough interior clean, or the $200 Premium Detail when the seats and carpet need extraction and shampoo.',
      'Add the $50 Exterior Wash for a hand wash and a spot-free hand dry. We bring our own water and power.',
    ],
    photo: PHOTO.bmw,
    point: { title: 'Right next door', text: 'Brea borders Fullerton, so it is a short drive for us.' },
    faq: { q: 'Is there a travel charge for Brea?', a: 'No. Brea gets the same prices and hours as Fullerton.' },
  }),
  placePage({
    slug: 'placentia',
    place: 'Placentia',
    areas: ['Chapman Avenue', 'Kraemer Boulevard', 'Golden Avenue', 'Orangethorpe Avenue'],
    lede: 'Placentia sits right on Fullerton’s east side. We bring the full interior detail to your driveway there.',
    paras: [
      'We detail cars across Placentia, in the neighborhoods off Chapman Avenue, Kraemer Boulevard, Golden Avenue and Orangethorpe Avenue.',
      'The Basic Detail ($150) usually takes 2 to 3 hours. The Premium Detail ($200) takes about 4 to 5 hours and adds extraction, full shampoo and UV protection.',
      'Start times run every day from 8 AM to 5 PM.',
    ],
    photo: PHOTO.interior,
    point: { title: 'Every day 8–5', text: 'Weekday or weekend, pick the start time that works.' },
    faq: { q: 'Is there a travel charge for Placentia?', a: 'No. Placentia gets the same prices and hours as Fullerton.' },
  }),
  placePage({
    slug: 'la-habra',
    place: 'La Habra',
    areas: ['La Bonita Park', 'Whittier Boulevard', 'Beach Boulevard', 'Imperial Highway'],
    lede: 'North of Fullerton, La Habra homes get the same Mint Glitz detail at the same prices.',
    paras: [
      'We come to La Habra homes near La Bonita Park and along Whittier Boulevard, Beach Boulevard and Imperial Highway.',
      'Kids and pets are hard on a cabin. The $200 Premium Detail adds extraction and full shampoo; the Basic Detail is $150.',
      'Add the $50 Exterior Wash to either detail. Prepay online with code PREPAY for $15 off, or pay after the detail.',
    ],
    photo: PHOTO.gmc,
    point: { title: 'Family cars welcome', text: 'Premium handles crumbs, spills and pet hair.' },
    faq: { q: 'Is there a travel charge for La Habra?', a: 'No. La Habra gets the same prices and hours as Fullerton.' },
  }),
  placePage({
    slug: 'buena-park',
    place: 'Buena Park',
    areas: ['Buena Park Downtown', 'Stanton Avenue', 'Crescent Avenue', 'Western Avenue'],
    lede: 'Buena Park is just west of Fullerton. We detail cars at homes, condos and offices across the city.',
    paras: [
      'We work around Buena Park Downtown and in the neighborhoods off Stanton Avenue, Crescent Avenue and Western Avenue.',
      'Condo and apartment parking works too, as long as your complex allows it and we can reach the car.',
      'Book the $150 Basic Detail or the $200 Premium Detail, plus the $50 Exterior Wash if you want the outside done.',
    ],
    photo: PHOTO.camaro,
    point: { title: 'Condos welcome', text: 'If your complex allows it, we can detail in your space.' },
    faq: { q: 'Can you work in my apartment parking?', a: 'Usually, yes. We bring our own water and power. Check that your complex allows it.' },
  }),
  placePage({
    slug: 'anaheim',
    place: 'Anaheim',
    areas: ['Downtown Anaheim', 'the Anaheim Packing District', 'Euclid Street', 'State College Boulevard'],
    lede: 'Anaheim borders Fullerton to the south. We bring the detail to Anaheim homes and workplaces.',
    paras: [
      'We come to homes and offices around Downtown Anaheim and the Anaheim Packing District, and along Euclid Street and State College Boulevard.',
      'Pick the $150 Basic Detail for upkeep, or the $200 Premium Detail when the cabin needs extraction and full shampoo.',
      'Add the $50 Exterior Wash to either package. We bring our own water and power.',
    ],
    photo: PHOTO.bmwFoam,
    point: { title: 'Home or office', text: 'We detail the car where it is parked.' },
    faq: { q: 'Do you cover all of Anaheim?', a: 'We come to homes and workplaces across Anaheim at the same prices as Fullerton. Call if you want to check your address.' },
  }),
  placePage({
    slug: 'yorba-linda',
    place: 'Yorba Linda',
    areas: ['Kellogg Drive', 'Imperial Highway', 'Esperanza Road'],
    lede: 'A short drive east, Yorba Linda drivers get the full interior detail without leaving home.',
    paras: [
      'We detail cars at Yorba Linda homes off Kellogg Drive, Imperial Highway and Esperanza Road.',
      'Family SUVs book the same packages as sedans: the $150 Basic Detail or the $200 Premium Detail with cloth and carpet extraction.',
      'Add the $50 Exterior Wash for a hand wash, tire scrub and tire shine.',
    ],
    photo: PHOTO.gmcFoam,
    point: { title: 'Self-contained', text: 'No hose or outlet needed at your address.' },
    faq: { q: 'Is there a travel charge for Yorba Linda?', a: 'No. Yorba Linda gets the same prices and hours as Fullerton.' },
  }),
  placePage({
    slug: 'la-mirada',
    place: 'La Mirada',
    areas: ['Imperial Highway', 'Santa Gertrudes Avenue', 'Leffingwell Road', 'Rosecrans Avenue'],
    lede: 'Just west of La Habra, La Mirada homes get the same Mint Glitz detail in their own driveway.',
    paras: [
      'We come to La Mirada homes off Imperial Highway, Santa Gertrudes Avenue, Leffingwell Road and Rosecrans Avenue.',
      'A Basic Detail usually takes 2 to 3 hours; a Premium Detail about 4 to 5 hours.',
      'Prices are the same as in Fullerton, with the $50 Exterior Wash available on either detail.',
    ],
    photo: PHOTO.interior,
    point: { title: 'Plan your day', text: 'Basic 2–3 hours, Premium 4–5 hours.' },
    faq: { q: 'Do you cover La Mirada?', a: 'Yes. La Mirada gets the same prices and hours as Fullerton.' },
  }),
  placePage({
    slug: 'cypress',
    place: 'Cypress',
    areas: ['Cypress College', 'Valley View Street', 'Ball Road', 'Moody Street'],
    lede: 'Southwest of Fullerton, Cypress homes and offices get the full Mint Glitz detail where the car is parked.',
    paras: [
      'We work near Cypress College and in the neighborhoods off Valley View Street, Ball Road and Moody Street.',
      'The Premium Detail ($200) handles stained seats and carpet with shampoo and extraction. The Basic Detail is $150.',
      'Add the $50 Exterior Wash to either one. Start times run every day from 8 AM to 5 PM.',
    ],
    photo: PHOTO.camaro,
    point: { title: 'Nothing to drop off', text: 'Your car stays at your address the whole time.' },
    faq: { q: 'Is there a travel charge for Cypress?', a: 'No. Cypress gets the same prices and hours as Fullerton.' },
  }),
]

export const LANDING_PAGES = [...SERVICE_PAGES, ...CITY_PAGES]

export function findLanding(path) {
  return LANDING_PAGES.find((p) => p.path === path)
}
