import { Fragment } from 'react'
import { Link } from 'react-router-dom'

export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Навигация" className="bg-fog text-muted max-md:hidden">
      <div className="wrap truncate py-2.5">
        {items.map(({ label, to }, i) => (
          <Fragment key={label + i}>
            {i > 0 && ' - '}
            {to ? <Link to={to} className="hover:text-navy">{label}</Link> : <span aria-current="page">{label}</span>}
          </Fragment>
        ))}
      </div>
    </nav>
  )
}
