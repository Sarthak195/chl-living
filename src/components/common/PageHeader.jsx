import { Link } from 'react-router-dom'
import Icon from '@/components/common/Icon'

// Page title, breadcrumb trail and optional right-aligned actions.
export default function PageHeader({ title, breadcrumbs = [], actions, description }) {
  return (
    <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {breadcrumbs.length > 0 && (
          <nav className="mb-1 flex items-center gap-1 text-xs text-ink-faint">
            {breadcrumbs.map((c, i) => (
              <span key={c.label} className="flex items-center gap-1">
                {i > 0 && <Icon name="ChevronRight" size={13} />}
                {c.to ? (
                  <Link to={c.to} className="hover:text-brand">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-ink-soft">{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="flex flex-wrap items-center gap-2 break-words text-xl font-bold text-ink">{title}</h1>
        {description && <p className="mt-0.5 text-sm text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}
