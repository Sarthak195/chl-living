import { useMonitoring } from '@/context/MonitoringContext'
import { IS_DEMO } from '@/utils/constants'
import { cn, formatRelative, formatWhen } from '@/utils/formatters'
import Icon from '@/components/common/Icon'

function TextButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded font-bold underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
    >
      {children}
    </button>
  )
}

// Always says which readings on screen are simulated and which are real.
export default function SourceBanner() {
  const { bands, liveBand } = useMonitoring()
  const { status, row, error } = liveBand
  if (!IS_DEMO) return null

  const warn = <Icon name="AlertTriangle" size={14} className="mr-1.5 inline align-[-2px]" />
  const demo = 'Demo mode: all biometric readings are simulated, not real patient measurements.'
  let content
  if (row) {
    const reading = row.lastUpdate
      ? `last reading ${formatWhen(row.lastUpdate)} (${formatRelative(row.lastUpdate)})`
      : 'no readings yet'
    content = (
      <>
        <span>
          The {bands.length || ''} residents marked Demo are simulated. {row.residentName} is a real Sensor Bio
          band, {reading}.{error && ` Could not refresh: ${error}`}
        </span>
        <TextButton onClick={liveBand.disconnect}>Disconnect</TextButton>
      </>
    )
  } else if (status === 'loading') {
    content = <span>{warn}{demo} Connecting the live band.</span>
  } else if (error) {
    content = (
      <>
        <span>{warn}{error} Showing simulated residents only.</span>
        <TextButton onClick={status === 'error' ? liveBand.refresh : liveBand.openDialog}>Try again</TextButton>
      </>
    )
  } else {
    content = (
      <>
        <span>{warn}{demo}</span>
        <TextButton onClick={liveBand.openDialog}>Connect live band</TextButton>
      </>
    )
  }

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b px-4 py-1.5 text-center text-xs font-medium',
        row ? 'border-brand/30 bg-brand-soft text-brand-dark' : 'border-warning/30 bg-warning-soft text-warning',
      )}
    >
      {content}
    </div>
  )
}
