import { useEffect, useMemo, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getResidentById, RESIDENTS } from '@/mock/residents'
import { getMedicalRecord, uploadDocument } from '@/services/medicalRecordService'
import { useAuth } from '@/context/AuthContext'
import { IS_DEMO, can } from '@/utils/constants'
import { ageFromDOB, cn, formatDate } from '@/utils/formatters'
import PageHeader from '@/components/common/PageHeader'
import Card from '@/components/common/Card'
import Button from '@/components/common/Button'
import Avatar from '@/components/common/Avatar'
import Icon from '@/components/common/Icon'
import Modal from '@/components/common/Modal'
import SearchInput from '@/components/common/SearchInput'
import EmptyState from '@/components/common/EmptyState'
import SourceTag from '@/components/common/SourceTag'
import { LoadingState } from '@/components/common/Spinner'

function Section({ title, icon, children, action }) {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
          <Icon name={icon} size={16} className="text-brand" />
          {title}
        </h3>
        {action}
      </div>
      {children}
    </Card>
  )
}

function Empty({ children }) {
  return <p className="text-sm text-ink-faint">{children}</p>
}

function RecordPicker() {
  const [q, setQ] = useState('')
  const list = RESIDENTS.filter((r) =>
    `${r.name} ${r.room} ${r.deviceId}`.toLowerCase().includes(q.trim().toLowerCase()),
  )
  return (
    <div className="space-y-5">
      <PageHeader
        title="Medical Records"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Medical Records' }]}
        description="Select a resident to view their centralized medical record."
      />
      <div className="sm:w-80">
        <SearchInput value={q} onChange={setQ} placeholder="Search residents" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((r) => (
          <Link key={r.id} to={`/records/${r.id}`} className="card flex items-center gap-3 p-4 transition-colors hover:border-brand">
            <Avatar name={r.name} size={40} />
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <span className="truncate">{r.name}</span>
                <SourceTag source={IS_DEMO ? 'demo' : null} />
              </p>
              <p className="text-xs text-ink-faint">Room {r.room} &middot; {r.deviceId}</p>
            </div>
            <Icon name="ChevronRight" size={16} className="ml-auto text-ink-faint" />
          </Link>
        ))}
      </div>
    </div>
  )
}

const TABS = ['Overview', 'Medications', 'Clinical', 'Documents', 'Care Notes']

export default function MedicalRecords() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, role } = useAuth()
  const resident = id ? getResidentById(id) : null

  const [record, setRecord] = useState(null)
  const [loading, setLoading] = useState(Boolean(id))
  const [tab, setTab] = useState('Overview')
  const [docs, setDocs] = useState([])
  const [notes, setNotes] = useState([])
  const [uploadOpen, setUploadOpen] = useState(false)

  useEffect(() => {
    if (!id) return undefined
    let active = true
    setLoading(true)
    getMedicalRecord(id)
      .then((r) => {
        if (!active) return
        setRecord(r)
        setDocs(r.documents)
        setNotes(r.careNotes)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [id])

  const canViewAll = can(role, 'viewAllRecords')

  if (!id) return <RecordPicker />
  if (!resident) {
    return (
      <EmptyState
        icon="ClipboardList"
        title="Record not found"
        action={<Button variant="secondary" icon="ArrowLeft" onClick={() => navigate('/records')}>Back</Button>}
      />
    )
  }

  const header = (
    <PageHeader
      title={<>{resident.name} <SourceTag source={IS_DEMO ? 'demo' : null} /></>}
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Medical Records', to: '/records' }, { label: resident.name }]}
      description={`Room ${resident.room} / Bed ${resident.bed} \u00B7 ${resident.gender}, ${ageFromDOB(resident.dob)} years \u00B7 Nurse ${resident.assignedNurse}`}
      actions={
        <Link to={`/patients/${resident.id}`}>
          <Button variant="secondary" size="sm" icon="Activity">Live vitals</Button>
        </Link>
      }
    />
  )

  if (loading) return <div className="space-y-5">{header}<LoadingState label="Loading record" /></div>

  if (!canViewAll) {
    return (
      <div className="space-y-5">
        {header}
        <Section title="Demographics" icon="User">
          <dl className="grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-ink-faint">Room / Bed</dt><dd className="text-ink">{resident.room} / {resident.bed}</dd>
            <dt className="text-ink-faint">Assigned nurse</dt><dd className="text-ink">{resident.assignedNurse}</dd>
            <dt className="text-ink-faint">Device</dt><dd className="text-ink">{resident.deviceId}</dd>
          </dl>
        </Section>
        <Card>
          <div className="flex items-center gap-2 text-sm text-ink-soft">
            <Icon name="ShieldAlert" size={16} className="text-warning" />
            Your role has limited access to medical records. Clinical details are hidden.
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {header}

      <div className="flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              'whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold transition-colors',
              tab === t ? 'border-brand text-brand' : 'border-transparent text-ink-soft hover:text-ink',
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' && record && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Section title="Conditions" icon="HeartPulse">
            {record.conditions.length ? (
              <ul className="space-y-1.5 text-sm">
                {record.conditions.map((c) => (
                  <li key={c.name} className="flex justify-between">
                    <span className="text-ink">{c.name}</span>
                    <span className="text-xs text-ink-faint">{c.status} &middot; since {c.since}</span>
                  </li>
                ))}
              </ul>
            ) : <Empty>No recorded conditions.</Empty>}
          </Section>
          <Section title="Allergies" icon="ShieldAlert">
            {record.allergies.length ? (
              <ul className="space-y-1.5 text-sm">
                {record.allergies.map((a) => (
                  <li key={a.substance} className="flex justify-between">
                    <span className="font-medium text-critical">{a.substance}</span>
                    <span className="text-xs text-ink-faint">{a.reaction} &middot; {a.severity}</span>
                  </li>
                ))}
              </ul>
            ) : <Empty>No known allergies.</Empty>}
          </Section>
          <Section title="Surgical History" icon="Stethoscope">
            {record.surgeries.length ? (
              <ul className="space-y-1.5 text-sm">
                {record.surgeries.map((s) => (
                  <li key={s.procedure} className="flex justify-between">
                    <span className="text-ink">{s.procedure}</span>
                    <span className="text-xs text-ink-faint">{formatDate(s.date)}</span>
                  </li>
                ))}
              </ul>
            ) : <Empty>No recorded surgeries.</Empty>}
          </Section>
          <Section title="Medical History" icon="ScrollText">
            <ul className="space-y-3">
              {record.medicalHistory.map((h) => (
                <li key={h.date} className="relative border-l-2 border-line pl-3">
                  <p className="text-sm font-medium text-ink">{h.event}</p>
                  <p className="text-xs text-ink-faint">{formatDate(h.date)}</p>
                  <p className="mt-0.5 text-sm text-ink-soft">{h.note}</p>
                </li>
              ))}
            </ul>
          </Section>
          {record.emergencyHistory.length > 0 && (
            <Section title="Emergency History" icon="Siren">
              <ul className="space-y-1.5 text-sm">
                {record.emergencyHistory.map((e) => (
                  <li key={e.date}>
                    <span className="font-medium text-ink">{e.type}</span>
                    <span className="ml-2 text-xs text-ink-faint">{formatDate(e.date)}</span>
                    <p className="text-sm text-ink-soft">{e.outcome}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      )}

      {tab === 'Medications' && record && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Section title="Current Medications" icon="Pill">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-line">
                {record.medications.map((m) => (
                  <tr key={m.name}>
                    <td className="py-2 font-medium text-ink">{m.name}</td>
                    <td className="py-2 text-right text-xs text-ink-faint">{m.frequency} &middot; {m.route}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
          <Section title="Today's Schedule" icon="Clock">
            <ul className="space-y-2">
              {record.medicationSchedule.map((s, i) => (
                <li key={i} className="flex items-center justify-between text-sm">
                  <span className="text-ink"><span className="tabular-nums text-ink-faint">{s.time}</span> &middot; {s.medication}</span>
                  <ScheduleChip status={s.status} />
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Prescriptions" icon="FileText">
            {record.prescriptions.map((p, i) => (
              <div key={i} className="text-sm">
                <p className="text-xs text-ink-faint">{formatDate(p.date)} &middot; {p.prescriber}</p>
                <p className="mt-1 text-ink">{p.items.join(', ')}</p>
              </div>
            ))}
          </Section>
        </div>
      )}

      {tab === 'Clinical' && record && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Section title="Doctor Consultations" icon="Stethoscope">
            <ul className="space-y-3">
              {record.consultations.map((c, i) => (
                <li key={i}>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-ink">{c.doctor}</span>
                    <span className="text-xs text-ink-faint">{formatDate(c.date)}</span>
                  </div>
                  <p className="text-xs text-brand">{c.specialty}</p>
                  <p className="mt-0.5 text-sm text-ink-soft">{c.summary}</p>
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Lab Reports" icon="FlaskConical">
            <ul className="space-y-2">
              {record.labReports.map((l, i) => (
                <li key={i} className="flex items-center justify-between text-sm">
                  <span className="text-ink">{l.panel}</span>
                  <span className={cn('text-xs font-semibold', l.flagged ? 'text-warning' : 'text-healthy')}>
                    {l.result}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        </div>
      )}

      {tab === 'Documents' && (
        <Section
          title="Medical Documents"
          icon="FileText"
          action={can(role, 'uploadDocuments') && <Button size="sm" icon="Upload" onClick={() => setUploadOpen(true)}>Upload</Button>}
        >
          {docs.length === 0 ? (
            <Empty>No documents uploaded yet.</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {docs.map((d, i) => (
                <li key={i} className="flex items-center gap-3 py-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-critical-soft text-critical">
                    <Icon name="FileText" size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{d.name}</p>
                    <p className="text-xs text-ink-faint">{formatDate(d.date)} &middot; {d.sizeKB} KB</p>
                  </div>
                  <Icon name="Download" size={16} className="text-ink-faint" />
                </li>
              ))}
            </ul>
          )}
          <UploadModal
            open={uploadOpen}
            onClose={() => setUploadOpen(false)}
            onUploaded={(doc) => setDocs((d) => [doc, ...d])}
            patientId={id}
          />
        </Section>
      )}

      {tab === 'Care Notes' && (
        <Section title="Care Notes" icon="ScrollText">
          {can(role, 'addCareNotes') && (
            <AddNote onAdd={(note) => setNotes((n) => [note, ...n])} author={user?.name} />
          )}
          <ul className="mt-3 space-y-3">
            {notes.map((n, i) => (
              <li key={i} className="border-l-2 border-line pl-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-ink">{n.author}</span>
                  <span className="text-xs text-ink-faint">{formatDate(n.date)}</span>
                </div>
                <p className="text-sm text-ink-soft">{n.note}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  )
}

function ScheduleChip({ status }) {
  const map = {
    given: { label: 'Given', c: 'bg-healthy-soft text-healthy' },
    due: { label: 'Due', c: 'bg-warning-soft text-warning' },
    scheduled: { label: 'Scheduled', c: 'bg-canvas text-ink-soft' },
  }
  const s = map[status] || map.scheduled
  return <span className={cn('rounded-md px-2 py-0.5 text-xs font-semibold', s.c)}>{s.label}</span>
}

function AddNote({ onAdd, author }) {
  const [text, setText] = useState('')
  function submit() {
    if (!text.trim()) return
    onAdd({ author: author || 'Staff', date: new Date().toISOString().slice(0, 10), note: text.trim() })
    setText('')
  }
  return (
    <div className="flex gap-2">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        placeholder="Add a care note"
        className="h-10 flex-1 rounded-lg border border-line-strong bg-surface px-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
      />
      <Button icon="Plus" onClick={submit}>Add</Button>
    </div>
  )
}

function UploadModal({ open, onClose, onUploaded, patientId }) {
  const [file, setFile] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit() {
    setError(null)
    setBusy(true)
    try {
      const doc = await uploadDocument(patientId, file)
      onUploaded(doc)
      setFile(null)
      onClose()
    } catch (e) {
      setError(e.message || 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Upload medical document"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={!file || busy} icon="Upload">{busy ? 'Uploading' : 'Upload'}</Button>
        </>
      }
    >
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line-strong bg-canvas px-4 py-8 text-center hover:border-brand">
        <Icon name="Upload" size={22} className="text-ink-faint" />
        <span className="text-sm font-medium text-ink">{file ? file.name : 'Choose a PDF, PNG or JPEG'}</span>
        <span className="text-xs text-ink-faint">Up to 10 MB</span>
        <input
          type="file"
          accept="application/pdf,image/png,image/jpeg"
          className="hidden"
          onChange={(e) => {
            setError(null)
            setFile(e.target.files?.[0] || null)
          }}
        />
      </label>
      {error && <p className="mt-2 text-sm text-critical">{error}</p>}
    </Modal>
  )
}
