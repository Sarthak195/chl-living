import { IS_DEMO } from '@/utils/constants'
import { cn } from '@/utils/formatters'
import Icon from '@/components/common/Icon'

const MAP = {
  live: { label: IS_DEMO ? 'Demo feed' : 'Live', icon: 'Wifi', text: 'text-healthy', dot: 'bg-healthy', pulse: true },
  connecting: { label: 'Connecting', icon: 'Wifi', text: 'text-ink-soft', dot: 'bg-ink-faint', pulse: true },
  reconnecting: { label: 'Reconnecting', icon: 'RefreshCw', text: 'text-warning', dot: 'bg-warning', pulse: true },
  error: { label: 'Disconnected', icon: 'WifiOff', text: 'text-critical', dot: 'bg-critical', pulse: false },
  closed: { label: 'Disconnected', icon: 'WifiOff', text: 'text-critical', dot: 'bg-critical', pulse: false },
  idle: { label: 'Idle', icon: 'WifiOff', text: 'text-ink-faint', dot: 'bg-ink-faint', pulse: false },
}

export default function ConnectionStatus({ status = 'idle', className }) {
  const s = MAP[status] || MAP.idle
  return (
    <span className={cn('inline-flex items-center gap-2 text-xs font-semibold', s.text, className)}>
      <span className="relative flex h-2 w-2">
        {s.pulse && (
          <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', s.dot)} />
        )}
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', s.dot)} />
      </span>
      {s.label}
    </span>
  )
}
