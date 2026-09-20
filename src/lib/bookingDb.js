// Talks to the Cloudflare Worker (D1 + Stripe). When VITE_API_URL is empty
// (local dev before the Worker exists), bookings fall back to localStorage so
// you can click through the whole flow. Payments always need the Worker.

import { SITE } from '../config/site'
import { serviceLabel, totalDue } from './pricing'

const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const hasApi = Boolean(API)

async function request(path, options = {}) {
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  let data = null
  try { data = await res.json() } catch { /* non-JSON error */ }
  if (!res.ok) {
    const err = new Error(data?.error || `Something went wrong. Please try again or call ${SITE.phoneDisplay}.`)
    err.status = res.status
    err.code = data?.code
    throw err
  }
  return data
}

const LOCAL_KEY = 'mg_local_bookings'
const readLocal = () => { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]') } catch { return [] } }

export async function getBookedTimes(date) {
  if (!hasApi) return readLocal().filter((b) => b.date === date).map((b) => b.time)
  const data = await request(`/api/availability?date=${encodeURIComponent(date)}`)
  return data.booked || []
}

export async function createPaymentIntent(payload, coupon) {
  if (!hasApi) {
    throw new Error('Online payment is not connected yet. Set VITE_API_URL to your Worker URL, or choose pay later.')
  }
  return request('/api/create-payment-intent', {
    method: 'POST',
    body: JSON.stringify({ ...payload, coupon: coupon || '' }),
  })
}

/** Either { paymentIntentId } for a paid booking, or the full payload + payLater: true. */
export async function createBooking(payload) {
  if (!hasApi) {
    const all = readLocal()
    if (all.some((b) => b.date === payload.date && b.time === payload.time)) {
      const err = new Error('That time was just booked. Please choose another.')
      err.status = 409
      throw err
    }
    const booking = {
      id: `${SITE.bookingPrefix}${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      date: payload.date,
      time: payload.time,
      service: serviceLabel(payload.services),
      total: totalDue(payload.services, ''),
      payment_status: 'Pay Later',
      name: payload.name, email: payload.email, phone: payload.phone,
      vehicle: payload.vehicle, address: payload.address,
    }
    localStorage.setItem(LOCAL_KEY, JSON.stringify([...all, booking]))
    return booking
  }
  const data = await request('/api/bookings', { method: 'POST', body: JSON.stringify(payload) })
  return data.booking
}
