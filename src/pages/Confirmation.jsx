import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { Check, Phone } from 'lucide-react'

import Btn from '../components/Btn.jsx'
import { SITE } from '../config/site'
import { money } from '../lib/pricing'
import { createBooking } from '../lib/bookingDb'
import { clearDraft, loadLastBooking, saveLastBooking } from '../lib/draft'

export default function Confirmation() {
  const location = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const pi = params.get('payment_intent')
  const redirectStatus = params.get('redirect_status')

  const [booking, setBooking] = useState(() => location.state?.booking || loadLastBooking())
  const [state, setState] = useState('ready') // ready | finalizing | error
  const [message, setMessage] = useState('')
  const ran = useRef(false)

  useEffect(() => { document.title = 'Booking confirmed | Mint Glitz Auto Detailing' }, [])

  // Wallets and bank redirects return here with ?payment_intent=... and no booking yet.
  useEffect(() => {
    if (!pi || ran.current || booking?.piId === pi) return
    ran.current = true
    if (redirectStatus && redirectStatus !== 'succeeded') {
      setState('error')
      setMessage(`The payment wasn't completed. You have not been charged. Call ${SITE.phoneDisplay} if you need help.`)
      return
    }
    setState('finalizing')
    createBooking({ paymentIntentId: pi })
      .then((b) => {
        const full = { ...b, piId: pi }
        saveLastBooking(full)
        clearDraft()
        setBooking(full)
        setState('ready')
      })
      .catch((err) => {
        setState('error')
        setMessage(
          err.status === 409
            ? err.message
            : `Your payment went through, but we couldn't save the booking. Call ${SITE.phoneDisplay} with reference ${pi}.`,
        )
      })
  }, [pi, redirectStatus, booking])

  useEffect(() => {
    if (!booking && !pi) navigate('/book', { replace: true })
  }, [booking, pi, navigate])

  if (state === 'finalizing') {
    return (
      <section className="ok">
        <div className="container ok-wrap">
          <p role="status" className="co-loading">Finishing your booking…</p>
        </div>
      </section>
    )
  }

  if (state === 'error') {
    return (
      <section className="ok">
        <div className="container ok-wrap">
          <h1 className="ok-title">We need a hand with this one</h1>
          <p className="ok-lede">{message}</p>
          <div className="ok-actions">
            <Btn href={SITE.phoneHref}><Phone size={20} aria-hidden="true" /> Call {SITE.phoneDisplay}</Btn>
            <Btn to="/book" variant="quiet">Start a new booking</Btn>
          </div>
        </div>
      </section>
    )
  }

  if (!booking) return null

  const paid = booking.payment_status === 'Paid'
  const rows = [
    ['Service', booking.service],
    ['Date', booking.date ? format(parseISO(booking.date), 'EEEE, MMMM d, yyyy') : ''],
    ['Start time', booking.time],
    ['Vehicle', booking.vehicle],
    ['Address', booking.address],
    ['Payment', paid ? `Paid${booking.total ? ` (${money(booking.total)})` : ''}` : `Pay later${booking.total ? `, ${money(booking.total)} due` : ''}`],
  ]

  return (
    <section className="ok">
      <div className="container ok-wrap">
        <span className="ok-badge" aria-hidden="true"><Check size={34} strokeWidth={3.5} /></span>
        <h1 className="ok-title">You're booked.</h1>
        <p className="ok-lede">
          Thanks{booking.name ? `, ${booking.name.split(' ')[0]}` : ''}. Your booking ID is <b className="ok-id">{booking.id}</b>.
          Keep it handy if you need to change anything.
        </p>

        <dl className="ok-card">
          {rows.map(([k, v]) => v ? (
            <div key={k} className="ok-row">
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ) : null)}
        </dl>

        <div className="ok-actions">
          <Btn href={SITE.phoneHref}><Phone size={20} aria-hidden="true" /> {SITE.phoneDisplay}</Btn>
          <Link to="/" className="btn btn--quiet btn--md">Back to home</Link>
        </div>
      </div>
    </section>
  )
}
