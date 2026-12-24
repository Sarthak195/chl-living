import { memo } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { formatClock, formatDateTime } from '@/utils/formatters'

function TooltipBox({ active, payload, unit }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  if (p.value == null) return null
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-[var(--shadow-pop)]">
      <p className="font-semibold text-ink">
        {p.value}
        <span className="ml-1 font-normal text-ink-faint">{unit}</span>
      </p>
      <p className="mt-0.5 text-ink-faint">{formatDateTime(p.t)}</p>
    </div>
  )
}

// Round local times inside the window: every 15 min, hour, 4 hours or midnight.
function timeTicks(from, to, rangeKey) {
  const d = new Date(from)
  let step
  if (rangeKey === '7d') {
    d.setHours(0, 0, 0, 0)
    step = () => d.setDate(d.getDate() + 1)
  } else if (rangeKey === '1h') {
    d.setMinutes(Math.floor(d.getMinutes() / 15) * 15, 0, 0)
    step = () => d.setTime(d.getTime() + 15 * 60000)
  } else {
    const hours = rangeKey === '24h' ? 4 : 1
    d.setHours(Math.floor(d.getHours() / hours) * hours, 0, 0, 0)
    step = () => d.setHours(d.getHours() + hours)
  }
  const ticks = []
  for (; d.getTime() <= to; step()) {
    if (d.getTime() >= from) ticks.push(d.getTime())
  }
  return ticks
}

// Above this many readings, a dot on each one smears the line into a band.
const MAX_DOTS = 120

// A single-metric time series. One hue, thin line, soft fill, quiet axes.
// `dots` marks readings (for sparse data); null values break the line.
function VitalChart({ id, title, unit, color = '#0e7490', data = [], range, from, to, dots, empty }) {
  const values = data.map((d) => d.value).filter((v) => v != null)
  const min = values.length ? Math.min(...values) : 0
  const max = values.length ? Math.max(...values) : 1
  const pad = Math.max(1, (max - min) * 0.2)
  const sevenDay = range?.key === '7d'

  // Sparse readings always keep their dot, so it stays clear where the line is only a link.
  const sparse = (range?.ms || 0) / 144 // 10 minutes in the 24 hour view
  const dot = ({ cx, cy, index }) => {
    const p = data[index] // undefined for a moment when the range gets shorter
    if (p?.value == null) return <g key={index} />
    const near = [data[index - 1], data[index + 1]].some((q) => q?.value != null && Math.abs(q.t - p.t) <= sparse)
    const show = values.length <= MAX_DOTS || !near
    return show ? <circle key={index} className="recharts-area-dot" cx={cx} cy={cy} r={2} fill={color} /> : <g key={index} />
  }

  return (
    <div className="h-full w-full min-w-0">
      <div className="mb-1 flex items-baseline justify-between">
        <h4 className="text-sm font-semibold text-ink">{title}</h4>
        <span className="text-xs text-ink-faint">{unit}</span>
      </div>
      <div className="h-44">
        {values.length === 0 ? (
          <p className="flex h-full items-center justify-center rounded-lg bg-canvas px-4 text-center text-sm text-ink-soft">
            {empty || 'No readings in this window.'}
          </p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
              <defs>
                <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.16} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#eef2f7" vertical={false} />
              <XAxis
                dataKey="t"
                type="number"
                domain={[from, to]}
                ticks={timeTicks(from, to, range?.key)}
                tickFormatter={(t) =>
                  sevenDay
                    ? new Date(t).toLocaleDateString([], { weekday: 'short' })
                    : formatClock(t)
                }
                tick={{ fontSize: 11, fill: '#8a98ab' }}
                tickLine={false}
                axisLine={{ stroke: '#e5eaf1' }}
                minTickGap={sevenDay ? 8 : 28}
              />
              <YAxis
                domain={[Math.max(0, Math.floor(min - pad)), Math.ceil(max + pad)]}
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#8a98ab' }}
                tickLine={false}
                axisLine={false}
                width={44}
              />
              <Tooltip
                content={<TooltipBox unit={unit} />}
                cursor={{ stroke: color, strokeWidth: 1, strokeDasharray: '3 3' }}
              />
              <Area
                // Straight lines for real readings: a smooth curve would suggest values nobody measured.
                type={dots ? 'linear' : 'monotone'}
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                fill={`url(#grad-${id})`}
                dot={dots ? dot : false}
                activeDot={{ r: 3, strokeWidth: 0 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}

// Memoised so the 3 second monitoring tick does not redraw unchanged charts.
export default memo(VitalChart)
