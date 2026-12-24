import { useState } from 'react'
import { useMonitoring } from '@/context/MonitoringContext'
import Modal from '@/components/common/Modal'
import Button from '@/components/common/Button'

// Mounted only while open, so the typed code and error start empty each time.
function AccessForm({ liveBand: { connect, disconnect, closeDialog } }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    setError(null)
    setBusy(true)
    setError(await connect(code))
    setBusy(false)
  }

  function cancel() {
    if (busy) disconnect()
    closeDialog()
  }

  return (
    <Modal open onClose={cancel} title="Connect live band" width="max-w-md">
      <form onSubmit={submit} className="space-y-3">
        <p className="text-sm text-ink-soft">
          These are real readings from one volunteer's Sensor Bio band, so they need an access code.
        </p>
        <label className="block text-sm font-semibold text-ink">
          Access code
          <input
            type="password"
            autoComplete="off"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm font-normal text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm font-medium text-critical">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={cancel}>Cancel</Button>
          {/* Not `disabled`: that would drop keyboard focus out of the dialog. */}
          <Button type="submit" aria-disabled={busy}>Connect</Button>
        </div>
      </form>
    </Modal>
  )
}

export default function AccessDialog() {
  const { liveBand } = useMonitoring()
  return liveBand.dialogOpen ? <AccessForm liveBand={liveBand} /> : null
}
