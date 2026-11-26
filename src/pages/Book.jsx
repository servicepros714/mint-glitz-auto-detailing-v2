import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { addDays, format, parseISO, startOfDay } from 'date-fns'
import toast from 'react-hot-toast'
import { Check } from 'lucide-react'

import Calendar from '../components/Calendar.jsx'
import StepBar from '../components/StepBar.jsx'
import { SCHEDULE, SERVICES, SITE } from '../config/site'
import { money, serviceById, serviceLabel, subtotal, toggleService } from '../lib/pricing'
import { buildSlots, businessNow, isSlotUnavailableByTime } from '../lib/slots'
import { getBookedTimes } from '../lib/bookingDb'
import { loadDraft, saveDraft } from '../lib/draft'

const STEPS = ['Service', 'Date', 'Time', 'Your info']

// A detail (Basic or Premium) is required; the Exterior Wash is an add-on only.
const hasDetailIn = (d) => d.services.some((id) => id === 'basic' || id === 'premium')
const reachable = (d) => (!hasDetailIn(d) ? 1 : !d.date ? 2 : !d.time ? 3 : 4)

const formatPhone = (raw) => {
  const d = raw.replace(/\D/g, '').slice(0, 10)
  if (d.length < 4) return d
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
}

const FIELD_RULES = [
  { key: 'name', message: 'Enter your full name.', ok: (v) => v.trim().length >= 2 },
  { key: 'phone', message: 'Enter a 10-digit phone number.', ok: (v) => v.replace(/\D/g, '').length === 10 },
  { key: 'email', message: 'Enter a valid email address.', ok: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) },
  { key: 'vehicle', message: 'Enter your vehicle as year, make and model.', ok: (v) => v.trim().length >= 3 },
  { key: 'address', message: 'Enter the address where we should detail your vehicle.', ok: (v) => v.trim().length >= 6 },
]

export default function Book() {
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [draft, setDraft] = useState(() => {
    const d = loadDraft()
    const pre = params.get('service')
    if (pre && SERVICES.some((s) => s.id === pre && !s.addon) && d.services.length === 0) {
      d.services = params.get('exterior') === '1' ? [pre, 'exterior'] : [pre]
    }
    return d
  })
  const [step, setStep] = useState(() => {
    const n = Number(params.get('step'))
    const wanted = n >= 1 && n <= 4 ? n : 1
    return Math.min(wanted, reachable(draft))
  })

  const [showAddon, setShowAddon] = useState(false) // step 1, second screen: optional Exterior Wash
  const [booked, setBooked] = useState([])
  const [loadingTimes, setLoadingTimes] = useState(false)
  const [timesError, setTimesError] = useState(false)
  const [errors, setErrors] = useState({})
  const fieldRefs = useRef({})

  useEffect(() => { saveDraft(draft) }, [draft])
  useEffect(() => { window.scrollTo(0, 0) }, [step, showAddon])

  // Calendar bounds in business time. If today has no bookable slots left, start tomorrow.
  const { minDate, maxDate } = useMemo(() => {
    const now = businessNow()
    const today = startOfDay(now)
    const todayIso = format(today, 'yyyy-MM-dd')
    const todayFull = isSlotUnavailableByTime(todayIso, SCHEDULE.lastStartMinutes, now)
    const min = todayFull ? addDays(today, 1) : today
    return { minDate: min, maxDate: addDays(today, SCHEDULE.maxDaysAhead) }
  }, [])

  // Live availability for the chosen day.
  useEffect(() => {
    if (step !== 3 || !draft.date) return undefined
    let cancelled = false
    setLoadingTimes(true)
    setTimesError(false)
    getBookedTimes(draft.date)
      .then((times) => {
        if (cancelled) return
        setBooked(times)
        setDraft((d) => (times.includes(d.time) ? { ...d, time: '' } : d))
      })
      .catch(() => { if (!cancelled) { setBooked([]); setTimesError(true) } })
      .finally(() => { if (!cancelled) setLoadingTimes(false) })
    return () => { cancelled = true }
  }, [step, draft.date])

  const total = subtotal(draft.services)
  const hasDetail = draft.services.some((id) => serviceById(id)?.group === 'detail')
  const detailName = serviceLabel(draft.services.filter((id) => serviceById(id)?.group === 'detail'))
  const slots = useMemo(() => buildSlots(), [])
  const now = businessNow()

  const setInfo = (key, value) => {
    setDraft((d) => ({ ...d, info: { ...d.info, [key]: key === 'phone' ? formatPhone(value) : value } }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: '' }))
  }

  const goNext = () => {
    if (step === 1) {
      if (!hasDetail) return toast.error('Choose Basic or Premium Detail to continue.')
      if (!showAddon) return setShowAddon(true)
      setStep(2)
    } else if (step === 2) {
      if (!draft.date) return toast.error('Pick a date to continue.')
      setStep(3)
    } else if (step === 3) {
      if (!draft.time) return toast.error('Pick a start time to continue.')
      setStep(4)
    }
  }

  const goBack = () => {
    if (step === 1) {
      if (showAddon) setShowAddon(false)
      else navigate('/')
    } else setStep(step - 1)
  }

  const submitInfo = (e) => {
    e.preventDefault()
    for (const rule of FIELD_RULES) {
      if (!rule.ok(draft.info[rule.key])) {
        setErrors({ [rule.key]: rule.message })
        toast.error(rule.message)
        fieldRefs.current[rule.key]?.focus()
        return
      }
    }
    navigate('/checkout')
  }

  const renderTimes = (list) => (
    <div className="slot-grid">
      {list.map((s) => {
        const taken = booked.includes(s.label)
        const past = isSlotUnavailableByTime(draft.date, s.minutes, now)
        const selected = draft.time === s.label
        return (
          <button
            key={s.label}
            type="button"
            className={`slot${selected ? ' is-selected' : ''}`}
            disabled={taken || past}
            aria-pressed={selected}
            onClick={() => setDraft((d) => ({ ...d, time: s.label }))}
          >
            <span>{s.label}</span>
            {taken && <small>Booked</small>}
          </button>
        )
      })}
    </div>
  )

  const renderPick = (s, opts = {}) => {
    const on = draft.services.includes(s.id)
    return (
      <button
        key={s.id}
        type="button"
        className={`pick${on ? ' is-on' : ''}`}
        aria-pressed={on}
        onClick={() => setDraft((d) => ({ ...d, services: toggleService(d.services, s.id) }))}
      >
        <span className="pick-box" aria-hidden="true">{on && <Check size={18} strokeWidth={3.5} />}</span>
        <span className="pick-body">
          <span className="pick-name">{opts.name || s.name}</span>
          <span className="pick-blurb">{opts.blurb || s.blurb}</span>
          {!opts.compact && (
            <span className="pick-feats">
              {s.features.map((f) => <span key={f}>{f}</span>)}
            </span>
          )}
        </span>
        <span className="pick-price">{s.addon ? '+' : ''}{money(s.price)}</span>
      </button>
    )
  }

  return (
    <div className="bk">
      <div className="container bk-wrap">
        <div className="bk-main">
          <ol className="steps" aria-label="Booking progress">
            {STEPS.map((label, i) => {
              const n = i + 1
              const state = n === step ? 'is-current' : n < step ? 'is-done' : ''
              return (
                <li key={label} className={`steps-item ${state}`} aria-current={n === step ? 'step' : undefined}>
                  <button
                    type="button"
                    disabled={n >= step}
                    onClick={() => setStep(n)}
                    aria-label={`${n < step ? 'Go back to ' : ''}${label}`}
                  >
                    <span className="steps-n">{n < step ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : n}</span>
                    <span className="steps-label">{label}</span>
                  </button>
                </li>
              )
            })}
          </ol>

          {step === 1 && !showAddon && (
            <section className="bk-panel" aria-labelledby="bk-h">
              <h1 id="bk-h" className="bk-title">Pick your detail</h1>
              <p className="bk-sub">Choose Basic or Premium Detail.</p>
              <div className="pick-list">
                {SERVICES.filter((s) => !s.addon).map((s) => renderPick(s))}
              </div>
            </section>
          )}

          {step === 1 && showAddon && (
            <section className="bk-panel" aria-labelledby="bk-h">
              <h1 id="bk-h" className="bk-title">Add an Exterior Wash?</h1>
              <p className="bk-sub">
                Optional. Add a full hand wash and shine to your {detailName}. Leave it off to continue with interior only.
              </p>
              <div className="pick-list">
                {renderPick(serviceById('exterior'), {
                  name: 'Add Exterior Wash',
                  blurb: 'Hand wash, rims, tire shine, door jambs & spot-free dry.',
                  compact: true,
                })}
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="bk-panel" aria-labelledby="bk-h">
              <h1 id="bk-h" className="bk-title">Choose a day</h1>
              <p className="bk-sub">Appointments start between 7:00 AM and 7:00 PM, seven days a week.</p>
              <Calendar
                value={draft.date}
                minDate={minDate}
                maxDate={maxDate}
                onChange={(iso) => setDraft((d) => ({ ...d, date: iso, time: d.date === iso ? d.time : '' }))}
              />
            </section>
          )}

          {step === 3 && (
            <section className="bk-panel" aria-labelledby="bk-h">
              <h1 id="bk-h" className="bk-title">Choose a start time</h1>
              <p className="bk-sub">
                {draft.date ? format(parseISO(draft.date), 'EEEE, MMMM d') : ''}. Times are Pacific.
              </p>
              {loadingTimes && <p className="bk-note" role="status">Checking open times…</p>}
              {timesError && (
                <p className="bk-note bk-note--warn" role="alert">
                  We couldn't load live availability. You can still pick a time and we'll confirm it, or call {SITE.phoneDisplay}.
                </p>
              )}
              <h2 className="slot-h">Morning</h2>
              {renderTimes(slots.filter((s) => s.minutes < 12 * 60))}
              <h2 className="slot-h">Afternoon</h2>
              {renderTimes(slots.filter((s) => s.minutes >= 12 * 60))}
            </section>
          )}

          {step === 4 && (
            <section className="bk-panel" aria-labelledby="bk-h">
              <h1 id="bk-h" className="bk-title">Where are we detailing?</h1>
              <p className="bk-sub">We'll use this to confirm your appointment.</p>
              <form id="info-form" className="form" onSubmit={submitInfo} noValidate>
                {[
                  { key: 'name', label: 'Full name', type: 'text', auto: 'name', ph: 'Jane Smith' },
                  { key: 'phone', label: 'Phone', type: 'tel', auto: 'tel', ph: '(714) 555-0123', mode: 'tel' },
                  { key: 'email', label: 'Email', type: 'email', auto: 'email', ph: 'you@example.com' },
                  { key: 'vehicle', label: 'Vehicle', type: 'text', auto: 'off', ph: 'e.g. 2021 Honda Accord' },
                  { key: 'address', label: 'Service address', type: 'text', auto: 'street-address', ph: 'Street, city, ZIP' },
                ].map((f) => (
                  <div key={f.key} className={`field${errors[f.key] ? ' has-error' : ''}`}>
                    <label htmlFor={`f-${f.key}`}>{f.label}</label>
                    <input
                      id={`f-${f.key}`}
                      ref={(el) => { fieldRefs.current[f.key] = el }}
                      type={f.type}
                      inputMode={f.mode}
                      autoComplete={f.auto}
                      placeholder={f.ph}
                      value={draft.info[f.key]}
                      onChange={(e) => setInfo(f.key, e.target.value)}
                      aria-invalid={Boolean(errors[f.key])}
                      aria-describedby={errors[f.key] ? `e-${f.key}` : undefined}
                    />
                    {errors[f.key] && <p id={`e-${f.key}`} className="field-error" role="alert">{errors[f.key]}</p>}
                  </div>
                ))}
              </form>
            </section>
          )}
        </div>

        <aside className="bk-rail" aria-hidden="true">
          <img className="bk-rail-a" src="/images/bmw-finish.webp" alt="" loading="lazy" />
          <img className="bk-rail-b" src="/images/gmc-finish.webp" alt="" loading="lazy" />
          <img className="bk-rail-c" src="/images/camaro-after.webp" alt="" loading="lazy" />
        </aside>
      </div>

      <StepBar
        total={total}
        onBack={goBack}
        onNext={goNext}
        form={step === 4 ? 'info-form' : undefined}
        nextLabel={step === 4 ? 'Continue to checkout' : 'Continue'}
      />
    </div>
  )
}