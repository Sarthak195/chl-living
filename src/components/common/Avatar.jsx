import { cn, initials } from '@/utils/formatters'

// Calm, professional initials avatar. Deterministic colour per name.
const COLORS = [
  'bg-brand',
  'bg-healthy',
  'bg-[#3f6ea5]',
  'bg-[#5b74a8]',
  'bg-[#2f8f83]',
  'bg-sidebar-soft',
]

function colorFor(name) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return COLORS[h % COLORS.length]
}

export default function Avatar({ name = '', src, size = 36, className }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn('rounded-full object-cover', className)}
        style={{ width: size, height: size }}
      />
    )
  }
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full font-semibold text-white',
        colorFor(name),
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
      aria-hidden="true"
    >
      {initials(name)}
    </div>
  )
}
