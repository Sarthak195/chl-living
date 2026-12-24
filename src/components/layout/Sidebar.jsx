import { NavLink } from 'react-router-dom'
import { navForRole, ROLE_LABELS } from '@/utils/constants'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/utils/formatters'
import Icon from '@/components/common/Icon'

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5 px-5 py-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand">
        <Icon name="Activity" size={20} className="text-white" />
      </div>
      <div className="leading-tight">
        <p className="text-sm font-bold text-white">CHL Urja</p>
        <p className="text-[11px] text-sidebar-ink">Clinical Portal</p>
      </div>
    </div>
  )
}

export default function Sidebar({ open, onClose }) {
  const { role } = useAuth()
  const items = navForRole(role)

  return (
    <>
      <div
        className={cn('fixed inset-0 z-40 bg-ink/50 lg:hidden', open ? 'block' : 'hidden')}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-sidebar text-sidebar-ink transition-transform duration-200',
          'lg:static lg:z-auto lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <BrandMark />
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {items.map((item) => (
            <NavLink
              key={item.key}
              to={item.path}
              end={item.path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-soft text-white'
                    : 'text-sidebar-ink hover:bg-sidebar-soft/60 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className={cn('flex w-5 justify-center', isActive ? 'text-brand' : 'text-sidebar-ink')}>
                    <Icon name={item.icon} size={18} />
                  </span>
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-sidebar-line px-5 py-4 text-[11px] text-sidebar-ink">
          <p className="font-semibold text-sidebar-ink/90">CHL Urja Care Facility</p>
          <p className="mt-0.5">{role ? `${ROLE_LABELS[role]} access` : 'Staff portal'}</p>
        </div>
      </aside>
    </>
  )
}
