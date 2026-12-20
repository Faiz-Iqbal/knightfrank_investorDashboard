import { ASSET_CLASS_TABS, type AssetClassSlug } from '@/lib/filters'
import { cn } from '@/lib/utils'

interface Props {
  active: AssetClassSlug
  counts: Record<AssetClassSlug, number>
  onChange: (slug: AssetClassSlug) => void
}

// Scrolls sideways inside its own box on narrow screens, so the page itself never does.
export function AssetClassTabs({ active, counts, onChange }: Props) {
  return (
    <nav aria-label="Asset Class" className="min-w-0 overflow-x-auto border-b border-border">
      <ul className="flex min-w-max gap-8">
        {ASSET_CLASS_TABS.map((tab) => {
          const isActive = tab.slug === active
          return (
            <li key={tab.slug}>
              <button
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onChange(tab.slug)}
                className={cn(
                  '-mb-px flex items-baseline gap-2 whitespace-nowrap border-b-2 py-3 text-[15px] transition-colors',
                  isActive
                    ? 'border-black font-bold text-ink'
                    : 'border-transparent text-muted hover:border-border-strong hover:text-ink active:text-ink',
                )}
              >
                {/* The label is always as wide as its bold version, so turning a tab bold never moves
                    the tabs beside it. The bold copy has no height, is hidden, and has empty alternative
                    text ("/ ''"), so screen readers never read it and the tab's name is unchanged. */}
                <span
                  data-label={tab.label}
                  className="inline-grid after:invisible after:h-0 after:overflow-hidden after:font-bold after:content-[attr(data-label)_/_'']"
                >
                  {tab.label}
                </span>
                <span className="text-[13px] font-normal text-muted">{counts[tab.slug]}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
