import { IS_DEMO } from '@/utils/constants'
import { cn } from '@/utils/formatters'
import { useMonitoring } from '@/context/MonitoringContext'

// Clear, honest marker that readings are simulated, never real measurements.
export default function DemoBadge({ className }) {
  const { row } = useMonitoring().liveBand
  if (!IS_DEMO) return null
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border border-warning/40 bg-warning-soft px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-warning',
        className,
      )}
      title={
        row
          ? `Residents marked Demo are simulated. ${row.residentName} is a real Sensor Bio band.`
          : 'All readings on this screen are simulated demo data, not real patient measurements.'
      }
    >
      {row ? 'Demo data + 1 real band' : 'Demo data'}
    </span>
  )
}
