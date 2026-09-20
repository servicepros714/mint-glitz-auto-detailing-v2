/** Static photo pair joined by a diagonal seam, echoing the slant in the logo. */
export default function SplitPhoto({
  left, right, altLeft, altRight, labels, cut = 56, skew = 14,
  objectPosition = '50% 50%', className = '',
}) {
  const top = cut
  const bottom = cut - skew
  return (
    <figure className={`split ${className}`.trim()}>
      <img className="split-img" src={left} alt={altLeft} loading="lazy" style={{ objectPosition }} />
      <img
        className="split-img"
        src={right}
        alt={altRight}
        loading="lazy"
        style={{ objectPosition, clipPath: `polygon(${top}% 0, 100% 0, 100% 100%, ${bottom}% 100%)` }}
      />
      <svg className="split-seam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line x1={top} y1="0" x2={bottom} y2="100" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="split-tag split-tag--l">{labels[0]}</span>
      <span className="split-tag split-tag--r">{labels[1]}</span>
    </figure>
  )
}
