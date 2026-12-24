// Everything business-specific lives here so the components stay generic.
// Only confirmed facts. Confirmed by the owner (Nov 26, 2026): mobile only, self-contained (own water and
// power), every day 8 AM–5 PM, Basic 2–3 hrs / Premium 4–5 hrs, same price in every city served,
// satisfaction guarantee, photos in public/images are real Mint Glitz jobs. Address and reviews follow the
// Google Business Profile. NOT confirmed, so never claim: insured, years in business, certified, eco
// products, cash/Venmo/Zelle, same price for every vehicle size, how long the Exterior Wash takes.

export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://mintglitzautodetailing.site').replace(/\/$/, '')

export const GOOGLE_PROFILE_URL = 'https://www.google.com/search?kgmid=/g/11z1wbz9_j&q=Mint+Glitz+Auto+Detailing'
export const GOOGLE_RATING = { value: 5.0, count: 25 } // as of Nov 26, 2026

// Real Google reviews: first name + last initial, typos fixed, no emojis.
// Left out (Nov 26, 2026): Hernandez (surname only), and the shorter one-liners. Trimmed: Young C. without
// "took about 2 hours" (the Premium Detail is usually 4 to 5 hours); Jay B. tidied.
export const REVIEWS = [
  { name: 'Alexander H.', text: 'Had a really good experience with Mint Glitz Auto Detailing. The service was great, everything was done with care, and the results looked amazing. Very happy with the overall experience. Definitely recommend them!' },
  { name: 'Young C.', text: 'I asked for a premium interior detail because the inside of my car was dirty and had spilled coffee and juice. Marco came right on time and fully cleaned the interior. Smells and looks brand new. Thanks! Will use y’all again.' },
  { name: 'Billy & Bonnie K.', text: 'We had Benjamin come out to detail our minivan. He was super helpful and did an amazing job. Car looks brand new inside and out. We will be recommending these services to our friends and neighbors 100%.' },
  { name: 'Jay B.', text: 'You came and took care of my truck, and the inside looks brand new. Paying a little extra was way worth it. Thanks, Mason.' },
  { name: 'Gary C.', text: 'They did an amazing job on my truck and they were super professional.' },
  { name: 'Antonio C.', text: 'These guys did an amazing job on my Audi A6. I’d definitely use these guys again and again.' },
  { name: 'Sunnday C.', text: 'I like these guys. They’re very professional and made my Audi’s interior look great. Use these guys!' },
  { name: 'Mabel R.', text: 'Very friendly, left my car very clean. I would definitely recommend them to my family.' },
]

export const SITE = {
  name: 'Mint Glitz Auto Detailing',
  shortName: 'Mint Glitz',
  phoneDisplay: '(714) 515-7991',
  phoneHref: 'tel:+17145157991',
  phoneSchema: '+1-714-515-7991',
  // Address exactly as the Google Business Profile shows it. Mobile only: customers don't visit.
  street: '400 W Orangethorpe Ave',
  postalCode: '92832',
  hours: 'Every day, 8 AM – 5 PM',
  city: 'Fullerton',
  region: 'CA',
  cityLine: 'Fullerton, CA',
  timezone: 'America/Los_Angeles',
  mapQuery: '400 W Orangethorpe Ave, Fullerton, CA 92832',
  // Edit to match where you actually work.
  serviceAreas: ['Fullerton', 'Brea', 'Placentia', 'La Habra', 'Buena Park', 'Anaheim', 'Yorba Linda'],
  // Portfolio identifiers. Must match worker/index.js.
  source: 'mintglitz',
  bookingPrefix: 'MGL-',
}

export const SERVICES = [
  {
    id: 'basic',
    name: 'Basic Detail',
    price: 150,
    duration: '2–3 hours',
    group: 'detail',
    blurb: 'A thorough interior reset for daily drivers.',
    features: [
      'Triple-Stage Vacuuming for Deep Debris Removal',
      'Complete Interior Surface Wipe-Down',
      'Floor Mat Cleaning & Restoration',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Detail',
    price: 200,
    duration: '4–5 hours',
    group: 'detail',
    blurb: 'Deep cleaning for carpets, cloth and glass, finished with UV protection.',
    features: [
      'Triple-Stage Vacuuming',
      'Cabin Application',
      'Dust Elimination',
      'Interior Window Cleaning',
      'Deep Carpet Cleaning',
      'Cloth & Carpet Extraction',
      'Full Interior Shampooing',
      'UV-Protectant Coating',
    ],
  },
  {
    id: 'exterior',
    name: 'Exterior Wash',
    price: 50,
    group: 'addon',
    addon: true,
    blurb: 'Add it to either detail. It is not sold on its own.',
    features: [
      'Hand-Washed Exterior',
      'Detailed Rim Cleaning',
      'Tire Scrub and Degrease',
      'Door Jamb & Panel Wipe-Down',
      'Premium Tire Shine Application',
      'Spot-Free Hand Drying',
    ],
  },
]

export const SCHEDULE = {
  firstStartMinutes: 8 * 60, // 8:00 AM (must match worker/worker.js)
  lastStartMinutes: 17 * 60, // 5:00 PM
  stepMinutes: 30,
  minLeadMinutes: 240, // earliest same-day slot = now + 4 hours
  maxDaysAhead: 90, // must match MAX_DAYS_AHEAD in worker/worker.js
}

export const PREPAY = { code: 'PREPAY', off: 15 }
export const COUPONS = { [PREPAY.code]: PREPAY.off, XMAS: 25 } // must match worker/worker.js

// Home page FAQ (also the FAQPage schema on /).
export const FAQS = [
  { q: 'Where do you detail my car?', a: 'At the address you enter when you book, in Fullerton or a nearby city. We are mobile and self-contained, so we bring our own water and power.' },
  { q: 'Which detail should I choose?', a: 'The Basic Detail ($150, about 2 to 3 hours) is a triple-stage vacuum, a full interior wipe-down and floor mat restoration. The Premium Detail ($200, about 4 to 5 hours) adds deep carpet cleaning, cloth and carpet extraction, full interior shampooing, interior windows and a UV-protectant coating.' },
  { q: 'Can I book just the exterior wash?', a: 'No. The Exterior Wash is a $50 add-on to the Basic or Premium Detail.' },
  { q: 'Do nearby cities cost more?', a: 'No. Prices are the same in Fullerton and every city we serve.' },
  { q: 'Do I have to pay when I book?', a: 'No. Pay online at checkout and take $15 off with code PREPAY, or choose pay later.' },
  { q: 'What if I am not happy with something?', a: 'Tell us. Every detail is backed by our satisfaction guarantee, and we will make it right.' },
  { q: 'How do I change or cancel a booking?', a: 'Call (714) 515-7991 and have your booking ID handy.' },
]
