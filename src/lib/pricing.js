import { SERVICES, PREPAY } from '../config/site'

export const money = (n) => `$${Number(n).toLocaleString('en-US')}`

export const serviceById = (id) => SERVICES.find((s) => s.id === id)

/** Basic and Premium are mutually exclusive. Exterior Wash stacks with either. */
export function toggleService(current, id) {
  const svc = serviceById(id)
  if (!svc) return current
  if (current.includes(id)) return current.filter((x) => x !== id)
  const next = svc.group === 'detail'
    ? current.filter((x) => serviceById(x)?.group !== 'detail')
    : [...current]
  next.push(id)
  return SERVICES.map((s) => s.id).filter((x) => next.includes(x))
}

export const subtotal = (ids) =>
  ids.reduce((sum, id) => sum + (serviceById(id)?.price || 0), 0)

export const discountFor = (coupon) =>
  coupon && coupon.toUpperCase() === PREPAY.code ? PREPAY.off : 0

export const totalDue = (ids, coupon) =>
  Math.max(0, subtotal(ids) - discountFor(coupon))

export const serviceLabel = (ids) =>
  ids.map((id) => serviceById(id)?.name).filter(Boolean).join(' + ')
