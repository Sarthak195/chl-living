import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { ROLES, ROLE_LABELS } from '@/utils/constants'
import Icon from '@/components/common/Icon'

const ROLE_BLURB = {
  [ROLES.ADMIN]: 'Full access: users, devices, residents, records, config.',
  [ROLES.NURSE]: 'Monitor bands, view records, acknowledge alerts, add notes.',
  [ROLES.STAFF]: 'View authorized resident and device information.',
}

const FEATURES = [
  'Monitor every active wearable band from one screen',
  'Live vitals, trends and anomaly flags per resident',
  'Centralized medical records and care notes',
  'Role-based access for nurses, staff and administrators',
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  function signIn(role) {
    login(role)
    navigate('/')
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-sidebar p-10 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand">
            <Icon name="Activity" size={22} className="text-white" />
          </div>
          <div>
            <p className="text-lg font-bold">CHL Urja</p>
            <p className="text-xs text-sidebar-ink">Clinical Monitoring Portal</p>
          </div>
        </div>
        <div>
          <h1 className="max-w-md text-3xl font-bold leading-snug">
            Watch over every resident, from one calm, clear screen.
          </h1>
          <ul className="mt-8 space-y-3">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-3 text-sm text-sidebar-ink">
                <span className="mt-0.5 text-brand">
                  <Icon name="CheckCircle2" size={18} />
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-sidebar-ink">
          For nurses, staff and administrators only. Not a patient-facing application.
        </p>
      </div>

      <div className="flex items-center justify-center bg-canvas p-6">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand">
              <Icon name="Activity" size={20} className="text-white" />
            </div>
            <p className="text-lg font-bold text-ink">CHL Urja</p>
          </div>

          <h2 className="text-xl font-bold text-ink">Sign in</h2>
          <p className="mt-1 text-sm text-ink-soft">Access the clinical monitoring portal.</p>

          <button
            type="button"
            onClick={() => signIn(ROLES.NURSE)}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-canvas"
          >
            <GoogleGlyph />
            Continue with Google
          </button>
          <p className="mt-2 text-center text-xs text-ink-faint">
            Real Google OAuth 2.0 is issued by the Go backend. This demo signs you in locally.
          </p>

          <div className="my-6 flex items-center gap-3 text-xs text-ink-faint">
            <span className="h-px flex-1 bg-line" />
            Demo access by role
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="space-y-2">
            {Object.values(ROLES).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => signIn(role)}
                className="flex w-full items-center justify-between rounded-lg border border-line bg-surface px-4 py-3 text-left transition-colors hover:border-brand hover:bg-brand-soft/40"
              >
                <span>
                  <span className="block text-sm font-semibold text-ink">{ROLE_LABELS[role]}</span>
                  <span className="block text-xs text-ink-faint">{ROLE_BLURB[role]}</span>
                </span>
                <Icon name="ChevronRight" size={18} className="text-ink-faint" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z" />
    </svg>
  )
}
