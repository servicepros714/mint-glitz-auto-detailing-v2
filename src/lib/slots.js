import { addMinutes, parse } from 'date-fns'
import { SCHEDULE, SITE } from '../config/site'

export function minutesToLabel(m) {
  const h = Math.floor(m / 60)
  const mm = m % 60
  const h12 = ((h + 11) % 12) + 1
  return `${h12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

export function buildSlots() {
  const out = []
  for (let m = SCHEDULE.firstStartMinutes; m <= SCHEDULE.lastStartMinutes; m += SCHEDULE.stepMinutes) {
    out.push({ minutes: m, label: minutesToLabel(m) })
  }
  return out
}

/** A Date whose local fields equal the current wall-clock time in the business timezone. */
export function businessNow() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: SITE.timezone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date())
  const get = (t) => Number(parts.find((p) => p.type === t).value)
  return new Date(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'))
}

/** dateStr is yyyy-MM-dd. True if the slot starts before now + lead time. */
export function isSlotUnavailableByTime(dateStr, minutes, now = businessNow()) {
  const day = parse(dateStr, 'yyyy-MM-dd', new Date())
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes)
  return start < addMinutes(now, SCHEDULE.minLeadMinutes)
}
