import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import { AddPropertyList } from '@/components/AddPropertyList'
import { ComparisonControls } from '@/components/ComparisonControls'
import { ComparisonPhoneTable } from '@/components/ComparisonPhoneTable'
import { ComparisonPrintHeader } from '@/components/ComparisonPrintHeader'
import { ComparisonTable } from '@/components/ComparisonTable'
import { Modal } from '@/components/Modal'
import { PageContainer } from '@/components/PageContainer'
import { RemoveFromCompareButton } from '@/components/RemoveFromCompareButton'
import { Button } from '@/components/ui/button'
import { textLinkClass } from '@/components/ui/text-link'
import { addableFavourites, isCompareFull } from '@/lib/compareList'
import { buildComparison, differencesOnly } from '@/lib/comparison'
import { savedProperties } from '@/lib/favourites'
import { COMPARE_PATH, propertyHref } from '@/lib/propertyDetail'
import { pickShown, shownPair } from '@/lib/shownPair'
import { usePageTitle } from '@/lib/usePageTitle'
import { useProperties } from '@/lib/useProperties'
import { cn } from '@/lib/utils'
import { useCompareStore } from '@/store/compareStore'
import { useFavouritesStore } from '@/store/favouritesStore'

// A text link that stands on its own line: 44px tall for touch below 1024px.
const tapClass = 'inline-flex min-h-11 items-center lg:min-h-0'

export default function ComparePage() {
  usePageTitle('Compare')
  const { status, properties } = useProperties()
  const ids = useCompareStore((s) => s.ids)
  const add = useCompareStore((s) => s.add)
  const remove = useCompareStore((s) => s.remove)
  const keepOnly = useCompareStore((s) => s.keepOnly)
  const favouriteIds = useFavouritesStore((s) => s.ids)
  const [onlyDifferences, setOnlyDifferences] = useState(false)
  const [adding, setAdding] = useState(false)
  const [preparedOn, setPreparedOn] = useState(() => new Date())
  const headingRef = useRef<HTMLHeadingElement>(null)
  const addRef = useRef<HTMLButtonElement>(null)
  const wasAdding = useRef(false)

  const compared = useMemo(() => savedProperties(ids, properties), [ids, properties])
  const all = useMemo(() => buildComparison(compared), [compared])
  const differences = useMemo(() => differencesOnly(all), [all])

  // The two on screen on a phone. The list can change here or in another tab, so the pair is brought
  // up to date while rendering: React starts again with the new pair before anything is drawn.
  const [pair, setPair] = useState<string[]>([])
  const currentPair = shownPair(compared.map((p) => p.id), pair)
  if (currentPair !== pair) setPair(currentPair)
  const shown = useMemo(() => savedProperties(currentPair, properties), [currentPair, properties])
  // Built from those two alone, so the tags and bars compare only what is on screen.
  const shownAll = useMemo(() => buildComparison(shown), [shown])
  const shownDifferences = useMemo(() => differencesOnly(shownAll), [shownAll])

  // Once the data is in, ids that are no longer in it are dropped, so they do not use up a place.
  // Never on an error: missing data is not the same as a missing property.
  useEffect(() => {
    if (status === 'ready' && properties.length > 0) keepOnly(properties.map((p) => p.id))
  }, [status, properties, keepOnly])

  // When the modal closes, focus goes back to the button that opened it, or to the heading if the
  // list is now full: a disabled button cannot hold focus.
  useEffect(() => {
    if (wasAdding.current && !adding) {
      if (addRef.current && !addRef.current.disabled) addRef.current.focus()
      else headingRef.current?.focus()
    }
    wasAdding.current = adding
  }, [adding])

  const addOne = (id: string) => {
    add(id)
    setAdding(false)
  }

  // The pressed button disappears with its column, so focus goes to the heading.
  const removeOne = (id: string) => {
    remove(id)
    headingRef.current?.focus()
  }

  // flushSync puts today's date on the page before the print window takes its copy.
  const download = () => {
    flushSync(() => setPreparedOn(new Date()))
    window.print()
  }

  // The list is in memory from the first render, so the count is known before the data loads.
  const count = status === 'ready' ? compared.length : ids.length
  const only = compared[0]

  return (
    <main>
      <PageContainer className="flex flex-col gap-8 py-10 paper:block paper:p-0">
        {count > 1 && <ComparisonPrintHeader preparedOn={preparedOn} differencesOnly={onlyDifferences} />}

        <div className="flex animate-rise-in flex-col gap-4 paper:my-3 paper:animate-none lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="flex shrink-0 flex-col gap-4 paper:gap-0.5">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="font-serif text-4xl leading-tight paper:text-2xl paper:outline-none md:text-[44px]"
            >
              Compare
            </h1>
            {/* Always in the page, so a screen reader hears every change, to 0 and from 0 too; atomic,
                so it hears the whole line and not just the new number. */}
            <p aria-live="polite" aria-atomic="true" className={cn('paper:text-xs', count === 0 && 'sr-only')}>
              <b>
                {count} {count === 1 ? 'Opportunity' : 'Opportunities'}
              </b>
              {count === 2 && ' side by side'}
              {count > 2 && (
                <>
                  <span className="paper:hidden md:hidden">, two shown at a time</span>
                  <span className="hidden paper:inline md:inline"> side by side</span>
                </>
              )}
            </p>
          </div>
          {status === 'ready' && (
            <ComparisonControls
              ids={ids}
              addRef={addRef}
              onAdd={() => setAdding(true)}
              differencesOnly={onlyDifferences}
              onDifferencesOnly={setOnlyDifferences}
              hiddenRows={differences.hidden}
              hiddenRowsOnPhone={shownDifferences.hidden}
              onDownload={download}
            />
          )}
        </div>

        {count === 0 && (
          <div className="flex flex-col items-start gap-3 border border-border bg-surface p-8">
            <p className="text-lg font-bold">Nothing to Compare Yet</p>
            <p className="text-muted">
              Use Add Property to choose from your favourites, or open a property and select Compare.
            </p>
            <Link to="/regions" className={cn(textLinkClass, tapClass)}>
              Browse Regions
            </Link>
          </div>
        )}

        {count > 0 && status === 'loading' && (
          <div role="status" aria-label="Loading compared properties" className="h-[420px] bg-surface" />
        )}

        {count > 0 && status === 'error' && (
          <div role="alert" className="flex flex-col items-start gap-4 border border-border bg-surface p-6">
            <p>We could not load your compared properties. Please try again.</p>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        )}

        {count === 1 && status === 'ready' && (
          <div className="flex flex-col items-start gap-6 border border-border bg-surface p-8">
            <div className="flex w-full items-start justify-between gap-4">
              <div className="min-w-0">
                <Link
                  to={propertyHref(only.id, COMPARE_PATH)}
                  className={cn(textLinkClass, tapClass, '-mt-2 max-w-full text-lg lg:mt-0')}
                >
                  {only.name}
                </Link>
                <p className="pt-1 text-sm text-muted">
                  {only.city}, {only.country}
                </p>
              </div>
              <RemoveFromCompareButton name={only.name} onRemove={() => removeOne(only.id)} className="-mt-2 -mr-3.5" />
            </div>
            <div className="flex flex-col items-start gap-3">
              <p className="text-muted">
                A comparison needs at least two properties. Use Add Property to choose from your favourites, or open
                another property and select Compare.
              </p>
              <Link to="/regions" className={cn(textLinkClass, tapClass)}>
                Browse Regions
              </Link>
            </div>
          </div>
        )}

        {/* Both tables are in the page and CSS shows one, because paper is narrower than 768px but needs
            the full table, with its photos already loaded. What is hidden is hidden from screen
            readers too. */}
        {count > 1 && status === 'ready' && (
          <>
            <ComparisonTable
              properties={compared}
              sections={onlyDifferences ? differences.sections : all}
              onRemove={removeOne}
              className="hidden paper:table md:table"
            />
            <ComparisonPhoneTable
              shown={shown}
              compared={compared}
              sections={onlyDifferences ? shownDifferences.sections : shownAll}
              onPick={(column, id) => setPair(pickShown(currentPair, column, id))}
              onRemove={removeOne}
              className="paper:hidden md:hidden"
            />
          </>
        )}

        <Modal open={adding} title="Add Property" onClose={() => setAdding(false)}>
          <AddPropertyList
            addable={addableFavourites(favouriteIds, ids, properties)}
            hasFavourites={savedProperties(favouriteIds, properties).length > 0}
            full={isCompareFull(ids)}
            onAdd={addOne}
          />
        </Modal>
      </PageContainer>
    </main>
  )
}
