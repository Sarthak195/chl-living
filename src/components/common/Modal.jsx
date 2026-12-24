import { useEffect, useRef } from 'react'
import { cn } from '@/utils/formatters'
import Icon from '@/components/common/Icon'

export default function Modal({ open, onClose, title, children, footer, width = 'max-w-lg' }) {
  const ref = useRef(null)

  // showModal keeps keyboard focus inside the dialog and blocks the page behind it.
  useEffect(() => {
    if (!open) return undefined
    const dialog = ref.current
    const opener = document.activeElement
    dialog.showModal()
    dialog.querySelector('input, select, textarea')?.focus()
    return () => {
      dialog.close()
      if (opener?.isConnected) opener.focus()
    }
  }, [open])

  if (!open) return null
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose?.()
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
      className={cn(
        'm-auto w-[calc(100%-2rem)] rounded-xl bg-surface p-0 text-ink shadow-[var(--shadow-pop)] backdrop:bg-ink/40',
        width,
      )}
    >
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <h2 className="text-sm font-bold text-ink">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-ink-faint hover:bg-canvas hover:text-ink"
          aria-label="Close"
        >
          <Icon name="X" size={18} />
        </button>
      </div>
      <div className="px-5 py-4">{children}</div>
      {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-3.5">{footer}</div>}
    </dialog>
  )
}
