import { ChevronLeft } from 'lucide-react'
import Btn from './Btn.jsx'
import { money } from '../lib/pricing'

/** Sticky bottom bar: running total + Back + Continue. Used on every booking step and checkout. */
export default function StepBar({ total, onBack, backLabel = 'Back', nextLabel = 'Continue', onNext, form, busy = false, nextDisabled = false }) {
  return (
    <div className="stepbar" role="region" aria-label="Booking navigation">
      <div className="stepbar-inner">
        <div className="stepbar-total">
          <span>Total</span>
          <b>{money(total)}</b>
        </div>
        <Btn variant="quiet" onClick={onBack} disabled={busy}>
          <ChevronLeft size={20} aria-hidden="true" /> {backLabel}
        </Btn>
        <Btn
          key={form ? 'submit' : 'next'}
          variant="primary"
          type={form ? 'submit' : 'button'}
          form={form}
          onClick={form ? undefined : onNext}
          disabled={busy || nextDisabled}
        >
          {nextLabel}
        </Btn>
      </div>
    </div>
  )
}
