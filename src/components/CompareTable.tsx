import type { AnswerRow } from '@/lib/assistantAnswers'
import { COMPARE_METRICS, compareCell } from '@/lib/compareTable'

const cell = 'border-t border-border px-3 py-2 text-left align-top'

// One column per property, one row per figure. A real table, so a screen reader can announce
// "Yield, Durr HQ, 14.0%" as it moves between cells.
export function CompareTable({ rows }: { rows: AnswerRow[] }) {
  return (
    // Wide tables scroll sideways inside the message, never the page. Focusable so a keyboard can scroll it.
    <div
      role="region"
      aria-label="Comparison table"
      tabIndex={0}
      className="max-w-full overflow-x-auto border border-border bg-white focus-visible:-outline-offset-2"
    >
      <table className="border-collapse text-[13px] leading-[18px]">
        <caption className="sr-only">Comparison of {rows.length} properties</caption>
        <thead>
          <tr>
            <td className="min-w-[150px] px-3 py-2" />
            {rows.map((r) => (
              <th key={r.id} scope="col" className="min-w-[150px] max-w-[220px] px-3 py-2 text-left align-bottom font-normal">
                <span className="block font-semibold text-ink">{r.name}</span>
                {r.confidential && <span className="block text-xs font-semibold text-kf-red">Confidential</span>}
                <span className="block text-muted">
                  {r.city}, {r.country}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARE_METRICS.map((m) => (
            <tr key={m.key}>
              <th scope="row" className={`${cell} font-normal text-muted`}>
                <span className="block">{m.label}</span>
                {m.note && <span className="block text-xs">{m.note}</span>}
              </th>
              {rows.map((r) => {
                const c = compareCell(r, m.key)
                return (
                  <td key={r.id} className={`${cell} text-ink`}>
                    <span className="block whitespace-nowrap font-semibold">{c.value}</span>
                    {c.note && <span className="block text-xs text-muted">{c.note}</span>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
