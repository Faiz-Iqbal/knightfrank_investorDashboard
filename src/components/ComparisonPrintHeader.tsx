import { Logo } from '@/components/Logo'
import { UNOFFICIAL_LINE } from '@/data/notice'
import { formatDate } from '@/lib/format'

interface Props {
  preparedOn: Date
  differencesOnly: boolean
}

// The top of the printed comparison; never on screen. It says when rows are left out, so a reader who
// only has the paper does not think one is missing by mistake.
export function ComparisonPrintHeader({ preparedOn, differencesOnly }: Props) {
  return (
    <div className="hidden text-[11px] text-muted paper:flex paper:items-end paper:justify-between">
      <Logo />
      <p className="text-right">
        Prepared {formatDate(preparedOn)}
        <span className="block">{UNOFFICIAL_LINE}</span>
        {differencesOnly && <span className="block font-semibold text-ink">Showing differences only</span>}
      </p>
    </div>
  )
}
