import { useId, useState, type FormEvent } from 'react'
import { FilterGroup } from '@/components/FilterGroup'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  draftFromFilters,
  EMPTY_DRAFT,
  parseFilterDraft,
  type FilterDraft,
  type FilterGroupKey,
  type RailValues,
} from '@/lib/filterForm'
import type { PropertyFilters } from '@/lib/filters'
import type { Tenure } from '@/types/property'

interface Props {
  /** The filters currently in the URL. The boxes start from these. */
  filters: PropertyFilters
  onApply: (values: RailValues) => void
  onClearAll: () => void
  /** Called after a successful Apply or Clear All, so the mobile sheet can close. */
  onDone?: () => void
  /**
   * One primary button per view: on the dashboard that is the assistant's Ask, so Apply is secondary.
   * The mobile sheet is a view of its own, so there Apply is primary.
   */
  applyVariant?: 'primary' | 'secondary'
}

type NumberField = Exclude<keyof FilterDraft, 'tenure'>

const TENURES: Tenure[] = ['Freehold', 'Leasehold']

// The parent gives this component a `key` built from the query string, so the draft is rebuilt
// whenever the URL changes from somewhere else (chips, Back, Clear All).
export function FilterRail({ filters, onApply, onClearAll, onDone, applyVariant = 'secondary' }: Props) {
  const uid = useId()
  const [draft, setDraft] = useState<FilterDraft>(() => draftFromFilters(filters))
  const [errors, setErrors] = useState<Partial<Record<FilterGroupKey, string>>>({})

  const setField = (field: NumberField, value: string) => setDraft((d) => ({ ...d, [field]: value }))

  const toggleTenure = (tenure: Tenure) =>
    setDraft((d) => ({
      ...d,
      tenure: d.tenure.includes(tenure) ? d.tenure.filter((t) => t !== tenure) : [...d.tenure, tenure],
    }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const result = parseFilterDraft(draft)
    if (!result.ok) {
      setErrors(result.errors)
      return
    }
    setErrors({})
    onApply(result.values)
    onDone?.()
  }

  const clearAll = () => {
    // Also reset the boxes, because the URL may not change (nothing applied) and the key would not fire.
    setDraft(EMPTY_DRAFT)
    setErrors({})
    onClearAll()
    onDone?.()
  }

  const box = (field: NumberField, label: string, group: FilterGroupKey) => {
    const id = `${uid}-${field}`
    return (
      <div className="flex flex-1 flex-col gap-1">
        <Label htmlFor={id} className="font-normal text-muted">
          {label}
        </Label>
        <Input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className="h-10"
          value={draft[field]}
          aria-invalid={errors[group] ? true : undefined}
          onChange={(e) => setField(field, e.target.value)}
        />
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6" aria-label="Filters">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-bold">Filters</h2>
        <Button type="button" variant="text" onClick={clearAll}>
          Clear All
        </Button>
      </div>

      <FilterGroup id={`${uid}-price`} title="Asking Price" unit="USD m" error={errors.price}>
        <div className="flex gap-3">
          {box('minPrice', 'Min', 'price')}
          {box('maxPrice', 'Max', 'price')}
        </div>
      </FilterGroup>

      <FilterGroup id={`${uid}-yield`} title="Yield" unit="%" error={errors.yield}>
        <div className="flex gap-3">
          {box('minYield', 'Min %', 'yield')}
          {box('maxYield', 'Max %', 'yield')}
        </div>
      </FilterGroup>

      <FilterGroup id={`${uid}-tenure`} title="Tenure">
        {TENURES.map((t) => (
          <label key={t} className="flex cursor-pointer items-center gap-3 text-[15px]">
            <input
              type="checkbox"
              className="size-5 accent-primary"
              checked={draft.tenure.includes(t)}
              onChange={() => toggleTenure(t)}
            />
            {t}
          </label>
        ))}
      </FilterGroup>

      <FilterGroup id={`${uid}-income`} title="Minimum Net Income" unit="USD m" error={errors.income}>
        {box('minNetIncome', 'Min', 'income')}
      </FilterGroup>

      <FilterGroup id={`${uid}-size`} title="Size" unit="sqm" error={errors.size}>
        <div className="flex gap-3">
          {box('minSize', 'Min', 'size')}
          {box('maxSize', 'Max', 'size')}
        </div>
      </FilterGroup>

      <Button type="submit" variant={applyVariant}>
        Apply
      </Button>
    </form>
  )
}
