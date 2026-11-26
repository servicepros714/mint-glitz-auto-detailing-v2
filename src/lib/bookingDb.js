// Talks to the Cloudflare Worker (worker/worker.js: D1 + Stripe, shared Servicepros714 database, scoped by
// source "mintglitz"). The Worker prices every booking from the service ids and saves a card booking as Paid
// only after checking the PaymentIntent with Stripe. A booking row is created only at checkout.

import { SITE } from '../config/site'
import { serviceLabel, totalDue } from './pricing'
import { loadDraft, toPayload } from './draft'

const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const hasApi = /^https?:\/\//.test(API)

async function request(path, options = {}) {
  if (!hasApi) throw new Error(`Online booking is not connected yet. Call ${SITE.phoneDisplay} to book.`)
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  let data = null
  try { data = await res.json() } catch { /* non-JSON error */ }
  if (!res.ok) {
    // Worker errors look like { error: 'message', code: 'slot_taken' | 'slot_taken_refunded' | ... }
    const err = new Error(data?.error || `Something went wrong. Please try again or call ${SITE.phoneDisplay}.`)
    err.status = res.status
    err.code = data?.code
    throw err
  }
  return data
}

export async function getBookedTimes(date) {
  const d = encodeURIComponent(date)
  const data = await request(`/api/availability?start=${d}&end=${d}`)
  return (data.booked && data.booked[date]) || []
}

// payload: toPayload(draft). The Worker ties the payment to the services, date and time.
export async function createPaymentIntent(payload, coupon) {
  return request('/api/create-payment-intent', {
    method: 'POST',
    body: JSON.stringify({
      services: payload.services, date: payload.date, time: payload.time,
      name: payload.name, email: payload.email, coupon: coupon || '',
    }),
  })
}

/**
 * Either { paymentIntentId } for a paid booking (the rest comes from the saved draft), or the full
 * payload + payLater: true. Returns the booking the confirmation page shows.
 */
export async function createBooking(input) {
  const base = input.services ? input : { ...toPayload(loadDraft()), ...input }
  const paid = Boolean(base.paymentIntentId)
  const res = await request('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      services: base.services, date: base.date, time: base.time,
      name: base.name, phone: base.phone, email: base.email, vehicle: base.vehicle, address: base.address,
      payLater: !paid,
      paymentIntentId: paid ? base.paymentIntentId : undefined,
    }),
  })
  return {
    id: res.id,
    payment_status: res.payment_status || (paid ? 'Paid' : 'Pay Later'),
    total: res.total ?? totalDue(base.services, ''),
    service: serviceLabel(base.services),
    date: base.date, time: base.time,
    name: base.name, vehicle: base.vehicle, address: base.address,
  }
}
