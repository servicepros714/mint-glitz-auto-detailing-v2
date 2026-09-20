import { Link } from 'react-router-dom'

/** One button primitive: renders a router Link, an <a>, or a <button>. */
export default function Btn({ to, href, variant = 'primary', size = 'md', className = '', children, ...rest }) {
  const cls = `btn btn--${variant} btn--${size} ${className}`.trim()
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>
  return <button type="button" className={cls} {...rest}>{children}</button>
}
