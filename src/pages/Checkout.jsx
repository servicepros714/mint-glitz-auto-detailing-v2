import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements, ExpressCheckoutElement, PaymentElement, useElements, useStripe,
} from '@stripe/react-stripe-js'
import toast from 'react-hot-toast'
import { ChevronLeft, Lock } from 'lucide-react'

import StepBar from '../components/StepBar.jsx'
import { PREPAY, SITE } from '../config/site'
import { discountFor, money, serviceLabel, subtotal } from '../lib/pricing'
import { createBooking, createPaymentIntent } from '../lib/bookingDb'
import { isDraftComplete, loadDraft, saveDraft, saveLastBooking, clearDraft, toPayload } from '../lib/draft'

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
const stripePromise = publishableKey ? loadStripe(publishableKey) : null

const appearance = {
  theme: 'flat',
  variables: {
    colorPrimary: '#8A2BC8',
    colorText: '#080808',
    colorDanger: '#B00020',
    fontFamily: 'Hanken Grotesk, system-ui, sans-serif',
    borderRadius: '2px',
    spacingUnit: '4px',
  },
  rules: {
    '.Input': { border: '1px solid #cfc3dc', boxShadow: 'none' },
    '.Input:focus': { border: '1px solid #8A2BC8', boxShadow: '0 0 0 2px rgba(138,43,200,.25)' },
  },
}

function PayForm({ payTotal, email, onPaid, onBack }) {
  const stripe = useStripe()
  const elements = useElements()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [hasExpress, setHasExpress] = useState(false)

  // Card form and Express Checkout buttons both end here. Stripe requires elements.submit() first;
  // Elements was created with the clientSecret, so confirmPayment gets only { elements }.
  async function pay() {
    if (!stripe || !elements || busy) return
    setBusy(true)
    setError('')
    try {
      const { error: submitError } = await elements.submit()
      if (submitError) {
        setError(submitError.message || 'Check your payment details.')
        return
      }
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: `${window.location.origin}/confirmation`, receipt_email: email },
        redirect: 'if_required',
      })
      if (stripeError) {
        setError(stripeError.message || 'The payment could not be completed.')
        return
      }
      if (paymentIntent && ['succeeded', 'processing'].includes(paymentIntent.status)) {
        await onPaid(paymentIntent.id)
      } else {
        setError('Your payment is still processing. Please call us before trying again so you are not charged twice.')
      }
    } catch (err) {
      setError(err?.message || 'The payment could not be completed. Please try again or choose pay later.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form id="pay-form" className="cf" onSubmit={(e) => { e.preventDefault(); pay() }}>
      <ExpressCheckoutElement
        onConfirm={() => pay()}
        onReady={({ availablePaymentMethods }) => setHasExpress(Boolean(availablePaymentMethods))}
        options={{ buttonHeight: 48 }}
      />
      {hasExpress && <p className="cf-or"><span>or pay with card</span></p>}
      <PaymentElement options={{ layout: 'tabs' }} />
      {error && <p className="cf-error" role="alert">{error}</p>}
      <p className="cf-secure"><Lock size={14} aria-hidden="true" /> Payments are processed securely by Stripe.</p>
      <StepBar
        total={payTotal}
        onBack={onBack}
        backLabel="Details"
        nextLabel={`Pay ${money(payTotal)}`}
        form="pay-form"
        busy={busy || !stripe}
      />
    </form>
  )
}

export default function Checkout() {
  const navigate = useNavigate()
  const draft = useMemo(() => loadDraft(), [])
  const complete = isDraftComplete(draft)

  const [coupon, setCoupon] = useState('')
  const [couponInput, setCouponInput] = useState('')
  const [clientSecret, setClientSecret] = useState('')
  const [initError, setInitError] = useState('')
  const [retry, setRetry] = useState(0)
  const [saving, setSaving] = useState(false)
  const [bookingError, setBookingError] = useState(null)

  useEffect(() => { if (!complete) navigate('/book', { replace: true }) }, [complete, navigate])

  const sub = subtotal(draft.services)
  const discount = discountFor(coupon)
  const payTotal = Math.max(0, sub - discount)

  // Create (or re-create when the coupon changes) the PaymentIntent.
  useEffect(() => {
    if (!complete || !publishableKey) return undefined
    let cancelled = false
    setClientSecret('')
    setInitError('')
    createPaymentIntent(toPayload(draft), coupon)
      .then((res) => { if (!cancelled) setClientSecret(res.clientSecret) })
      .catch((err) => { if (!cancelled) setInitError(err.message) })
    return () => { cancelled = true }
    // draft is stable for this page's lifetime
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coupon, retry, complete])

  const applyCode = (raw) => {
    const code = raw.trim().toUpperCase()
    if (!code) return toast.error('Enter a code to apply.')
    if (code !== PREPAY.code) return toast.error("That code isn't valid.")
    setCoupon(PREPAY.code)
    setCouponInput('')
    toast.success(`${money(PREPAY.off)} off applied.`)
  }

  const finish = (booking) => {
    saveLastBooking(booking)
    clearDraft()
    navigate('/confirmation', { state: { booking }, replace: true })
  }

  const handleError = (err) => {
    if (err.status === 409) {
      saveDraft({ ...draft, time: '' })
      setBookingError({ message: err.message, pickNewTime: true })
    } else {
      setBookingError({ message: err.message })
    }
  }

  const onPaid = async (paymentIntentId) => {
    try {
      finish({ ...(await createBooking({ paymentIntentId })), piId: paymentIntentId })
    } catch (err) {
      handleError({
        ...err,
        message: err.status === 409
          ? err.message
          : `Your payment went through, but we couldn't save the booking. Call ${SITE.phoneDisplay} with reference ${paymentIntentId}.`,
        status: err.status,
      })
    }
  }

  const payLater = async () => {
    if (saving) return
    setSaving(true)
    try {
      finish(await createBooking({ ...toPayload(draft), payLater: true }))
    } catch (err) {
      handleError(err)
      setSaving(false)
    }
  }

  if (!complete) return null

  return (
    <div className="co">
      <div className="container checkout-single">
        <Link to="/book?step=4" className="co-back"><ChevronLeft size={18} aria-hidden="true" /> Back to your details</Link>
        <h1 className="co-title">Secure checkout</h1>

        {!coupon && (
          <div className="co-prepay">
            <p>
              <b>{money(PREPAY.off)} off</b> when you pay now
            </p>
            <button type="button" className="co-prepay-btn" onClick={() => applyCode(PREPAY.code)}>
              Apply {PREPAY.code}
            </button>
          </div>
        )}

        <div className="co-summary">
          <div className="co-row">
            <span>{serviceLabel(draft.services)}</span>
            <span>{money(sub)}</span>
          </div>
          {discount > 0 && (
            <div className="co-row co-row--discount">
              <span>Code {coupon}</span>
              <span>&minus;{money(discount)}</span>
            </div>
          )}
          <div className="co-row co-row--total">
            <span>Total</span>
            <span>{money(payTotal)}</span>
          </div>
        </div>

        {!coupon && (
          <form
            className="co-coupon"
            onSubmit={(e) => { e.preventDefault(); applyCode(couponInput) }}
          >
            <label htmlFor="coupon">Have a code?</label>
            <div>
              <input
                id="coupon"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                autoCapitalize="characters"
                autoComplete="off"
                placeholder="Enter code"
              />
              <button type="submit" className="btn btn--dark btn--sm">Apply</button>
            </div>
          </form>
        )}

        {bookingError && (
          <div className="co-alert" role="alert">
            <p>{bookingError.message}</p>
            {bookingError.pickNewTime && <Link to="/book?step=3" className="btn btn--primary btn--sm">Choose another time</Link>}
          </div>
        )}

        <div className="co-pay">
          {!publishableKey ? (
            <p className="co-alert">
              Online payment isn't set up yet. Add <code>VITE_STRIPE_PUBLISHABLE_KEY</code> to <code>.env.local</code>, or choose pay later.
            </p>
          ) : initError ? (
            <div className="co-alert" role="alert">
              <p>{initError}</p>
              <button type="button" className="btn btn--dark btn--sm" onClick={() => setRetry((n) => n + 1)}>Try again</button>
            </div>
          ) : !clientSecret ? (
            <p className="co-loading" role="status">Preparing secure payment…</p>
          ) : (
            <Elements key={clientSecret} stripe={stripePromise} options={{ clientSecret, appearance }}>
              <PayForm

                payTotal={payTotal}
                email={draft.info.email.trim()}
                onPaid={onPaid}
                onBack={() => navigate('/book?step=4')}
              />
            </Elements>
          )}
        </div>

        <p className="co-later">
          <button type="button" onClick={payLater} disabled={saving}>
            {saving ? 'Booking…' : "I'll pay later"}
          </button>
        </p>
      </div>

      {/* When Stripe isn't rendered, keep the sticky bar so Back still works. */}
      {(!publishableKey || initError || !clientSecret) && (
        <StepBar total={payTotal} onBack={() => navigate('/book?step=4')} backLabel="Details" nextLabel="Pay now" nextDisabled />
      )}
    </div>
  )
}
