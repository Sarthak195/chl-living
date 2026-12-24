import { cn } from '@/utils/formatters'

// Says where a row's readings come from: the simulator or the real band.
export default function SourceTag({ source, className }) {
  if (!source) return null
  const real = source === 'band'
  return (
    <span
      className={cn(
        'inline-block shrink-0 whitespace-nowrap rounded border px-1.5 align-middle text-[10px] font-bold uppercase leading-4 tracking-wide',
        real ? 'border-brand/40 bg-brand-soft text-brand-dark' : 'border-warning/40 bg-warning-soft text-warning',
        className,
      )}
    >
      {real ? 'Real band' : 'Demo'}
    </span>
  )
}
