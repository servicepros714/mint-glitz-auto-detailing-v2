import { useState } from 'react'
import {
  addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isAfter, isBefore,
  isSameMonth, parseISO, startOfMonth, startOfWeek, subMonths,
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Calendar({ value, onChange, minDate, maxDate }) {
  const [month, setMonth] = useState(() => startOfMonth(value ? parseISO(value) : minDate))

  const days = eachDayOfInterval({ start: startOfWeek(month), end: endOfWeek(endOfMonth(month)) })
  const canPrev = isAfter(startOfMonth(month), startOfMonth(minDate))
  const canNext = isBefore(startOfMonth(month), startOfMonth(maxDate))

  return (
    <div className="cal">
      <div className="cal-head">
        <button type="button" className="cal-nav" onClick={() => setMonth(subMonths(month, 1))} disabled={!canPrev} aria-label="Previous month">
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <h3 aria-live="polite">{format(month, 'MMMM yyyy')}</h3>
        <button type="button" className="cal-nav" onClick={() => setMonth(addMonths(month, 1))} disabled={!canNext} aria-label="Next month">
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="cal-grid" role="grid" aria-label="Choose a date">
        {WEEKDAYS.map((d) => <span key={d} className="cal-dow" role="columnheader">{d}</span>)}
        {days.map((day) => {
          if (!isSameMonth(day, month)) return <span key={day.toISOString()} className="cal-blank" aria-hidden="true" />
          const iso = format(day, 'yyyy-MM-dd')
          const disabled = isBefore(day, minDate) || isAfter(day, maxDate)
          const selected = value === iso
          return (
            <button
              key={iso}
              type="button"
              role="gridcell"
              className={`cal-day${selected ? ' is-selected' : ''}`}
              disabled={disabled}
              aria-pressed={selected}
              aria-label={format(day, 'EEEE, MMMM d')}
              onClick={() => onChange(iso)}
            >
              <span>{format(day, 'd')}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
