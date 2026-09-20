// Everything business-specific lives here so the components stay generic.

export const SITE = {
  name: 'Mint Glitz Auto Detailing',
  shortName: 'Mint Glitz',
  phoneDisplay: '(714) 515-7991',
  phoneHref: 'tel:+17145157991',
  city: 'Fullerton',
  region: 'CA',
  cityLine: 'Fullerton, CA',
  timezone: 'America/Los_Angeles',
  mapQuery: 'Fullerton, CA',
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
    blurb: 'Add it to either detail, or book it on its own.',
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
  firstStartMinutes: 7 * 60, // 7:00 AM
  lastStartMinutes: 19 * 60, // 7:00 PM
  stepMinutes: 30,
  minLeadMinutes: 240, // earliest same-day slot = now + 4 hours
  maxDaysAhead: 60,
}

export const PREPAY = { code: 'PREPAY', off: 15 }
