const DRAFT_KEY = 'mg_booking_draft'
const LAST_KEY = 'mg_last_booking'

export const EMPTY_INFO = { name: '', phone: '', email: '', vehicle: '', address: '' }
export const emptyDraft = () => ({ services: [], date: '', time: '', info: { ...EMPTY_INFO } })

export function loadDraft() {
  try {
    const raw = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null')
    if (raw) {
      return {
        ...emptyDraft(),
        ...raw,
        services: Array.isArray(raw.services) ? raw.services : [],
        info: { ...EMPTY_INFO, ...(raw.info || {}) },
      }
    }
  } catch { /* ignore */ }
  return emptyDraft()
}

export function saveDraft(draft) {
  try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)) } catch { /* ignore */ }
}

export function clearDraft() {
  try { sessionStorage.removeItem(DRAFT_KEY) } catch { /* ignore */ }
}

export function saveLastBooking(b) {
  try { sessionStorage.setItem(LAST_KEY, JSON.stringify(b)) } catch { /* ignore */ }
}

export function loadLastBooking() {
  try { return JSON.parse(sessionStorage.getItem(LAST_KEY) || 'null') } catch { return null }
}

export const isDraftComplete = (d) =>
  d.services.length > 0 && !!d.date && !!d.time &&
  Object.values(d.info).every((v) => String(v).trim().length > 0)

export const toPayload = (d) => ({
  services: d.services,
  date: d.date,
  time: d.time,
  name: d.info.name.trim(),
  phone: d.info.phone.trim(),
  email: d.info.email.trim(),
  vehicle: d.info.vehicle.trim(),
  address: d.info.address.trim(),
})
