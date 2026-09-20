// Mint Glitz Auto Detailing: booking + payment Worker
// Bindings (set in the Cloudflare dashboard):
//   DB                D1 database
//   STRIPE_SECRET_KEY secret  (sk_live_... / sk_test_...)
//   ALLOWED_ORIGIN    optional text, e.g. https://mintglitzautodetailing.com (defaults to *)
//   ADMIN_TOKEN       optional secret, required only for PATCH /api/bookings/:id

const SOURCE = 'mintglitz'
const ID_PREFIX = 'MGL-'
const SITE_NAME = 'Mint Glitz Auto Detailing'
const SITE_PHONE = '(714) 515-7991'
const TABLE = 'bookings'
const TZ = 'America/Los_Angeles'
const DEFAULT_STATUS = 'Confirmed'

const SLOT = { first: 7 * 60, last: 19 * 60, step: 30 }
const MIN_LEAD_MIN = 240
const MAX_DAYS_AHEAD = 60

// Admin dashboard compatibility: these are the only columns it may patch.
const PATCHABLE = ['reschedule_date', 'reschedule_time', 'original_date', 'original_time', 'notes2']

const SERVICES = {
  basic: { name: 'Basic Detail', price: 150, group: 'detail' },
  premium: { name: 'Premium Detail', price: 200, group: 'detail' },
  exterior: { name: 'Exterior Wash', price: 50, group: 'addon' },
}
const PREPAY = { code: 'PREPAY', off: 15 }

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const bad = (error, status = 400, extra = {}) => ({ status, data: { error, ...extra } })

function corsHeaders(request, env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

async function readJson(request) {
  try { return await request.json() } catch { return {} }
}

const labelFor = (m) => {
  const h = Math.floor(m / 60)
  const mm = m % 60
  return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
const SLOT_MINUTES = []
for (let m = SLOT.first; m <= SLOT.last; m += SLOT.step) SLOT_MINUTES.push(m)
const SLOT_LABELS = SLOT_MINUTES.map(labelFor)

/** Accepts "8:00 AM" or "08:00" and returns the canonical "8:00 AM" label. */
function normTime(t) {
  if (!t) return ''
  const s = String(t).trim().toUpperCase()
  const m = s.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/)
  if (!m) return s
  if (m[3]) return `${Number(m[1])}:${m[2]} ${m[3]}`
  return labelFor(Number(m[1]) * 60 + Number(m[2]))
}
const minutesOf = (label) => SLOT_MINUTES[SLOT_LABELS.indexOf(label)]

function nowInBusinessTz() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value]),
  )
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: (Number(parts.hour) % 24) * 60 + Number(parts.minute) }
}

const dayNumber = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000)
}

function validateSlot(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return 'Choose a valid date.'
  const label = normTime(time)
  if (!SLOT_LABELS.includes(label)) return 'Choose a valid start time.'
  const now = nowInBusinessTz()
  const diff = dayNumber(date) - dayNumber(now.date)
  if (Number.isNaN(diff) || diff < 0) return 'That date has already passed.'
  if (diff > MAX_DAYS_AHEAD) return `Bookings open up to ${MAX_DAYS_AHEAD} days ahead.`
  if (diff === 0 && minutesOf(label) < now.minutes + MIN_LEAD_MIN) return 'That time is too soon. Please choose a later slot.'
  return null
}

function validateCustomer(b) {
  const clean = (v, max) => String(v ?? '').trim().slice(0, max)
  if (clean(b.name, 120).length < 2) return 'Enter your full name.'
  const digits = clean(b.phone, 30).replace(/\D/g, '')
  if (digits.length < 10 || digits.length > 11) return 'Enter a valid 10-digit phone number.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(b.email, 200))) return 'Enter a valid email address.'
  if (clean(b.vehicle, 120).length < 3) return 'Enter your vehicle (year, make, model).'
  if (clean(b.address, 300).length < 6) return 'Enter the address where we should detail your vehicle.'
  return null
}

function price(ids, coupon) {
  if (!Array.isArray(ids) || ids.length === 0) return { error: 'Choose at least one service.' }
  const unique = [...new Set(ids)]
  if (unique.some((id) => !SERVICES[id])) return { error: 'Unknown service selected.' }
  if (unique.filter((id) => SERVICES[id].group === 'detail').length > 1) {
    return { error: 'Choose either Basic Detail or Premium Detail, not both.' }
  }
  const total = unique.reduce((s, id) => s + SERVICES[id].price, 0)
  const applied = String(coupon || '').trim().toUpperCase() === PREPAY.code
  const discount = applied ? PREPAY.off : 0
  return {
    ids: unique,
    total,
    discount,
    coupon: applied ? PREPAY.code : '',
    pay: Math.max(0, total - discount),
    name: unique.map((id) => SERVICES[id].name).join(' + '),
  }
}

function newId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return ID_PREFIX + Array.from(bytes, (b) => chars[b % chars.length]).join('')
}

/* ------------------------------------------------------------------ */
/* Stripe (REST, no SDK)                                               */
/* ------------------------------------------------------------------ */

async function stripeCall(env, method, path, params) {
  const res = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      ...(params ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: params ? new URLSearchParams(params) : undefined,
  })
  return res.json()
}

/* ------------------------------------------------------------------ */
/* D1                                                                  */
/* ------------------------------------------------------------------ */

const CREATE_TABLE = `
  CREATE TABLE IF NOT EXISTS ${TABLE} (
    id TEXT PRIMARY KEY,
    date TEXT,
    time TEXT,
    service TEXT,
    name TEXT,
    phone TEXT,
    email TEXT,
    vehicle TEXT,
    address TEXT,
    notes TEXT,
    source TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT '${DEFAULT_STATUS}',
    reschedule_date TEXT,
    reschedule_time TEXT,
    notes2 TEXT,
    original_date TEXT,
    original_time TEXT,
    payment_status TEXT
  )`
const CREATE_INDEX = `CREATE INDEX IF NOT EXISTS idx_${TABLE}_source_date ON ${TABLE} (source, date)`

let schemaReady = false
async function ensureSchema(db) {
  if (schemaReady) return
  // D1 exec() treats each newline as a statement break, so flatten first.
  for (const sql of [CREATE_TABLE, CREATE_INDEX]) {
    await db.exec(sql.replace(/\s+/g, ' ').trim())
  }
  schemaReady = true
}

async function bookedTimes(db, date) {
  const { results } = await db
    .prepare(`SELECT date, time, reschedule_date, reschedule_time, status FROM ${TABLE} WHERE source = ? AND (date = ? OR reschedule_date = ?)`)
    .bind(SOURCE, date, date)
    .all()
  const out = new Set()
  for (const r of results || []) {
    if (/^cancel/i.test(r.status || '')) continue
    const moved = r.reschedule_date && r.reschedule_time
    const d = moved ? r.reschedule_date : r.date
    const t = moved ? r.reschedule_time : r.time
    if (d === date) out.add(normTime(t))
  }
  return [...out]
}

const isSlotTaken = async (db, date, time) => (await bookedTimes(db, date)).includes(normTime(time))

const totalFromNotes = (notes) => {
  const m = String(notes || '').match(/Total \$(\d+(?:\.\d+)?)/)
  return m ? Number(m[1]) : null
}

const publicBooking = (r) => ({
  id: r.id,
  date: r.date,
  time: r.time,
  service: r.service,
  name: r.name,
  email: r.email,
  phone: r.phone,
  vehicle: r.vehicle,
  address: r.address,
  payment_status: r.payment_status,
  total: totalFromNotes(r.notes),
})

/* ------------------------------------------------------------------ */
/* Route handlers: each returns { status, data }                       */
/* ------------------------------------------------------------------ */

// Payment route: must never wait on D1 or schema init.
async function createPaymentIntent(request, env) {
  if (!env.STRIPE_SECRET_KEY) return bad('Payments are not configured yet. Please choose pay later or call ' + SITE_PHONE + '.', 500)
  const b = await readJson(request)

  const priced = price(b.services, b.coupon)
  if (priced.error) return bad(priced.error)
  const slotErr = validateSlot(b.date, b.time)
  if (slotErr) return bad(slotErr)
  const custErr = validateCustomer(b)
  if (custErr) return bad(custErr)

  // Soft availability check: skip silently if D1 is unavailable.
  try {
    if (env.DB && (await isSlotTaken(env.DB, b.date, b.time))) {
      return bad('That time was just booked. Please choose another.', 409, { code: 'slot_taken' })
    }
  } catch { /* do not block payment on a DB hiccup */ }

  const time = normTime(b.time)
  const params = {
    amount: String(priced.pay * 100),
    currency: 'usd',
    'automatic_payment_methods[enabled]': 'true',
    receipt_email: String(b.email).trim(),
    description: `${SITE_NAME}: ${priced.name} on ${b.date} at ${time}`,
    'metadata[source]': SOURCE,
    'metadata[services]': priced.ids.join(','),
    'metadata[date]': b.date,
    'metadata[time]': time,
    'metadata[coupon]': priced.coupon,
    'metadata[name]': String(b.name).trim().slice(0, 120),
    'metadata[phone]': String(b.phone).trim().slice(0, 30),
    'metadata[email]': String(b.email).trim().slice(0, 200),
    'metadata[vehicle]': String(b.vehicle).trim().slice(0, 120),
    'metadata[address]': String(b.address).trim().slice(0, 300),
  }
  const pi = await stripeCall(env, 'POST', '/payment_intents', params)
  if (pi.error) return bad('We could not start the payment. Please try again.', 502)

  return {
    status: 200,
    data: {
      clientSecret: pi.client_secret,
      paymentIntentId: pi.id,
      amount: pi.amount,
      total: priced.total,
      discount: priced.discount,
    },
  }
}

const invalidDate = (url) =>
  /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('date') || '') ? null : bad('Invalid date.')

async function createBooking(request, env) {
  const b = await readJson(request)
  let rec
  let paid = false
  let pi = null

  if (b.paymentIntentId) {
    if (!env.STRIPE_SECRET_KEY) return bad('Payments are not configured yet.', 500)
    pi = await stripeCall(env, 'GET', `/payment_intents/${encodeURIComponent(String(b.paymentIntentId))}`)
    if (pi.error) return bad('We could not verify that payment.', 400)
    if (pi.status !== 'succeeded') return bad('That payment has not completed yet.', 402)
    const md = pi.metadata || {}
    if (md.source !== SOURCE) return bad('That payment does not belong to this site.', 400)

    // Idempotent: the same payment never creates two bookings.
    const existing = await env.DB
      .prepare(`SELECT * FROM ${TABLE} WHERE source = ? AND notes LIKE ? LIMIT 1`)
      .bind(SOURCE, `%${pi.id}%`)
      .first()
    if (existing) return { status: 200, data: { ok: true, booking: publicBooking(existing) } }

    rec = {
      services: String(md.services || '').split(',').filter(Boolean),
      date: md.date, time: md.time, coupon: md.coupon,
      name: md.name, phone: md.phone, email: md.email, vehicle: md.vehicle, address: md.address,
    }
    paid = true
  } else if (b.payLater === true) {
    rec = b
  } else {
    return bad('Choose to pay now or pay later.')
  }

  const priced = price(rec.services, paid ? rec.coupon : '')
  if (priced.error) return bad(priced.error)
  const slotErr = validateSlot(rec.date, rec.time)
  const custErr = validateCustomer(rec)
  // A paid booking whose slot has since passed is still honored by phone, so only block pay-later on time errors.
  if (!paid && slotErr) return bad(slotErr)
  if (custErr) return bad(custErr)

  const time = normTime(rec.time)
  if (await isSlotTaken(env.DB, rec.date, time)) {
    if (paid) {
      await stripeCall(env, 'POST', '/refunds', { payment_intent: pi.id })
      return bad('That time was just booked by someone else. Your payment has been refunded. Please choose another time.', 409, { code: 'slot_taken_refunded' })
    }
    return bad('That time was just booked. Please choose another.', 409, { code: 'slot_taken' })
  }

  const id = newId()
  const paidAmount = paid ? pi.amount / 100 : priced.total
  const notes = paid
    ? `Total $${paidAmount}${priced.coupon ? ` | Coupon ${priced.coupon}` : ''} | Stripe ${pi.id}`
    : `Total $${paidAmount} | Pay later`

  await env.DB
    .prepare(`INSERT INTO ${TABLE} (id, date, time, service, name, phone, email, vehicle, address, notes, source, created_at, status, payment_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(
      id, rec.date, time, priced.name,
      String(rec.name).trim(), String(rec.phone).trim(), String(rec.email).trim(),
      String(rec.vehicle).trim(), String(rec.address).trim(),
      notes, SOURCE, new Date().toISOString(), DEFAULT_STATUS,
      paid ? 'Paid' : 'Pay Later',
    )
    .run()

  return {
    status: 200,
    data: {
      ok: true,
      booking: {
        id, date: rec.date, time, service: priced.name,
        name: String(rec.name).trim(), email: String(rec.email).trim(), phone: String(rec.phone).trim(),
        vehicle: String(rec.vehicle).trim(), address: String(rec.address).trim(),
        payment_status: paid ? 'Paid' : 'Pay Later',
        total: paidAmount,
      },
    },
  }
}

async function patchBooking(request, env, id) {
  const auth = request.headers.get('Authorization') || ''
  if (!env.ADMIN_TOKEN || auth !== `Bearer ${env.ADMIN_TOKEN}`) return bad('Unauthorized', 401)
  const body = await readJson(request)
  const sets = []
  const vals = []
  for (const key of PATCHABLE) {
    if (key in body) {
      sets.push(`${key} = ?`)
      vals.push(body[key] == null ? null : String(body[key]))
    }
  }
  if (!sets.length) return bad('No patchable fields provided.')
  vals.push(id, SOURCE)
  const res = await env.DB
    .prepare(`UPDATE ${TABLE} SET ${sets.join(', ')} WHERE id = ? AND source = ?`)
    .bind(...vals)
    .run()
  return { status: 200, data: { ok: true, changes: res.meta?.changes ?? 0 } }
}

/* ------------------------------------------------------------------ */
/* Router                                                              */
/* ------------------------------------------------------------------ */

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env)
    const reply = ({ status, data }) =>
      new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })

    const url = new URL(request.url)
    const { pathname } = url
    const method = request.method

    try {
      // Payment and health routes come first and never touch D1 or schema init.
      if (pathname === '/api/health') return reply({ status: 200, data: { ok: true, source: SOURCE } })
      if (pathname === '/api/create-payment-intent' && method === 'POST') return reply(await createPaymentIntent(request, env))

      if (!env.DB) return reply(bad('Database is not bound to this Worker.', 500))
      await ensureSchema(env.DB)

      if (pathname === '/api/availability' && method === 'GET') {
        const invalid = invalidDate(url)
        if (invalid) return reply(invalid)
        const date = url.searchParams.get('date')
        return reply({ status: 200, data: { date, booked: await bookedTimes(env.DB, date) } })
      }

      if (pathname === '/api/bookings' && method === 'POST') return reply(await createBooking(request, env))

      const m = pathname.match(/^\/api\/bookings\/([\w-]+)$/)
      if (m && method === 'PATCH') return reply(await patchBooking(request, env, m[1]))

      return reply(bad('Not found', 404))
    } catch (err) {
      console.error(err)
      return reply(bad(`Something went wrong on our end. Please try again or call ${SITE_PHONE}.`, 500))
    }
  },
}
