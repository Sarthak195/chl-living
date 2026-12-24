import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useMonitoring } from '@/context/MonitoringContext'
import { ROLES, ROLE_LABELS } from '@/utils/constants'
import { cn } from '@/utils/formatters'
import Icon from '@/components/common/Icon'
import Avatar from '@/components/common/Avatar'
import SourceTag from '@/components/common/SourceTag'
import ConnectionStatus from '@/components/common/ConnectionStatus'

function useOutside(ref, onClose) {
  useEffect(() => {
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [ref, onClose])
}

function GlobalSearch() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const { rows } = useMonitoring()
  useOutside(ref, () => setOpen(false))

  const results = q.trim()
    ? rows.filter((r) => {
        const t = q.toLowerCase()
        return (
          r.residentName.toLowerCase().includes(t) ||
          r.room.toLowerCase().includes(t) ||
          r.deviceId.toLowerCase().includes(t)
        )
      }).slice(0, 6)
    : []

  function go(id) {
    setQ('')
    setOpen(false)
    navigate(`/patients/${id}`)
  }

  return (
    <div ref={ref} className="relative w-full max-w-md">
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-faint">
        <Icon name="Search" size={16} />
      </span>
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search residents, rooms or device IDs"
        className="h-10 w-full rounded-lg border border-line-strong bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20"
      />
      {open && q.trim() && (
        <div className="absolute z-30 mt-1.5 w-full overflow-hidden rounded-lg border border-line bg-surface shadow-[var(--shadow-pop)]">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-ink-soft">No residents match "{q}".</p>
          ) : (
            results.map((r) => (
              <button
                key={r.residentId}
                type="button"
                onClick={() => go(r.residentId)}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-canvas"
              >
                <Avatar name={r.residentName} size={30} />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-x-2 text-sm font-semibold text-ink">
                    <span>{r.residentName}</span>
                    <SourceTag source={r.source} />
                  </span>
                  <span className="block truncate text-xs text-ink-faint">
                    {r.source === 'band' ? r.room : `Room ${r.room}`} &middot; {r.deviceId}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}

function ProfileMenu() {
  const { user, role, switchRole, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  useOutside(ref, () => setOpen(false))

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 hover:bg-canvas"
      >
        <Avatar name={user?.name || 'User'} size={32} />
        <span className="hidden text-left sm:block">
          <span className="block text-sm font-semibold leading-tight text-ink">{user?.name}</span>
          <span className="block text-xs leading-tight text-ink-faint">{ROLE_LABELS[role]}</span>
        </span>
        <Icon name="ChevronDown" size={15} className="text-ink-faint" />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-1.5 w-60 overflow-hidden rounded-lg border border-line bg-surface shadow-[var(--shadow-pop)]">
          <div className="border-b border-line px-4 py-3">
            <p className="text-sm font-semibold text-ink">{user?.name}</p>
            <p className="truncate text-xs text-ink-faint">{user?.email}</p>
          </div>
          <div className="px-2 py-2">
            <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              Switch role (demo)
            </p>
            {Object.values(ROLES).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  switchRole(r)
                  setOpen(false)
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-canvas',
                  r === role ? 'font-semibold text-brand' : 'text-ink-soft',
                )}
              >
                {ROLE_LABELS[r]}
                {r === role && <Icon name="CheckCircle2" size={15} />}
              </button>
            ))}
          </div>
          <div className="border-t border-line p-2">
            <button
              type="button"
              onClick={() => {
                logout()
                navigate('/login')
              }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-critical hover:bg-critical-soft"
            >
              <Icon name="LogOut" size={16} />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function TopNav({ onMenu }) {
  const { status, summary } = useMonitoring()
  const notifications = summary ? summary.criticalAlerts + summary.warningCount : 0

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenu}
        className="rounded-lg p-2 text-ink-soft hover:bg-canvas lg:hidden"
        aria-label="Open menu"
      >
        <Icon name="Menu" size={20} />
      </button>

      <GlobalSearch />

      <div className="ml-auto flex items-center gap-2 sm:gap-4">
        <div className="hidden sm:block">
          <ConnectionStatus status={status} />
        </div>
        <Link
          to="/alerts"
          className="relative rounded-lg p-2 text-ink-soft hover:bg-canvas"
          aria-label="Alerts"
        >
          <Icon name="Bell" size={19} />
          {notifications > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-critical px-1 text-[10px] font-bold text-white">
              {notifications}
            </span>
          )}
        </Link>
        <div className="h-6 w-px bg-line" />
        <ProfileMenu />
      </div>
    </header>
  )
}
