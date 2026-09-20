import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/**
 * Drag slider. "Before" is the base layer, "After" is clipped with
 * inset(0 0 0 pos%). With `sweep`, it plays one dirty-to-clean reveal on load.
 */
const SWEEP_FROM = 94

export default function BeforeAfter({
  before, after, alt, initial = 50, sweep = false, priority = false,
  objectPosition = '50% 50%', labels = ['Before', 'After'],
}) {
  const boxRef = useRef(null)
  const dragging = useRef(false)
  const touched = useRef(false)
  const [pos, setPos] = useState(sweep ? SWEEP_FROM : initial)

  const fromClientX = useCallback((x) => {
    const r = boxRef.current.getBoundingClientRect()
    setPos(Math.max(0, Math.min(100, ((x - r.left) / r.width) * 100)))
  }, [])

  useEffect(() => {
    if (!sweep) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPos(initial)
      return undefined
    }
    let raf
    let t0
    const delay = 600
    const duration = 1700
    const tick = (t) => {
      if (touched.current) return
      if (t0 === undefined) t0 = t
      const p = Math.min(1, Math.max(0, (t - t0 - delay) / duration))
      const eased = 1 - Math.pow(1 - p, 3)
      setPos(SWEEP_FROM + (initial - SWEEP_FROM) * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [sweep, initial])

  const onDown = (e) => {
    touched.current = true
    dragging.current = true
    e.currentTarget.setPointerCapture?.(e.pointerId)
    fromClientX(e.clientX)
  }
  const onMove = (e) => { if (dragging.current) fromClientX(e.clientX) }
  const onUp = (e) => {
    dragging.current = false
    e.currentTarget.releasePointerCapture?.(e.pointerId)
  }
  const onKey = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      touched.current = true
      const step = e.key === 'ArrowLeft' ? -5 : 5
      setPos((p) => Math.max(0, Math.min(100, p + step)))
    }
  }

  return (
    <div
      ref={boxRef}
      className="ba"
      style={{ touchAction: 'pan-y' }}
      role="slider"
      tabIndex={0}
      aria-label={`${labels[0]} and ${labels[1]} comparison. Use left and right arrow keys.`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
    >
      <img
        className="ba-img"
        src={before}
        alt={alt}
        style={{ objectPosition }}
        loading={priority ? 'eager' : 'lazy'}
        draggable={false}
      />
      <img
        className="ba-img"
        src={after}
        alt=""
        style={{ objectPosition, clipPath: `inset(0 0 0 ${pos}%)` }}
        loading={priority ? 'eager' : 'lazy'}
        draggable={false}
      />
      <span className="ba-tag ba-tag--l">{labels[0]}</span>
      <span className="ba-tag ba-tag--r">{labels[1]}</span>
      <span className="ba-line" style={{ left: `${pos}%` }}>
        <span className="ba-knob">
          <ChevronLeft size={18} aria-hidden="true" />
          <ChevronRight size={18} aria-hidden="true" />
        </span>
      </span>
    </div>
  )
}
