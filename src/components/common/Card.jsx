import { cn } from '@/utils/formatters'

export default function Card({ className, children, padded = true, ...rest }) {
  return (
    <div className={cn('card', padded && 'p-5', className)} {...rest}>
      {children}
    </div>
  )
}
