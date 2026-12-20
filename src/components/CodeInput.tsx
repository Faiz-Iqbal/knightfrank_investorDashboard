import { useState, type ChangeEventHandler, type ClipboardEventHandler, type SyntheticEvent } from 'react'
import { cn } from '@/lib/utils'

interface Props {
  id: string
  value: string
  /** Number of boxes, and the most digits allowed. */
  length: number
  onChange: ChangeEventHandler<HTMLInputElement>
  onPaste?: ClipboardEventHandler<HTMLInputElement>
  disabled?: boolean
  invalid?: boolean
  'aria-describedby'?: string
}

// Six boxes drawn over ONE real input. The input is invisible but does all the work (typing,
// paste, autofill, the numeric keypad), so nothing behaves differently from a plain field.
// The boxes are only a picture of its value, so screen readers skip them.
export function CodeInput({ id, value, length, onChange, onPaste, disabled, invalid, 'aria-describedby': describedBy }: Props) {
  const [focused, setFocused] = useState(false)
  // The box that gets the next digit, or the last one once the code is full.
  const activeIndex = Math.min(value.length, length - 1)

  // Keep the caret at the end, so tapping a middle box cannot put digits in the wrong place.
  function caretToEnd(e: SyntheticEvent<HTMLInputElement>) {
    const input = e.currentTarget
    if (input.selectionStart !== value.length || input.selectionEnd !== value.length) {
      input.setSelectionRange(value.length, value.length)
    }
  }

  return (
    <div className="relative">
      <div aria-hidden="true" className={cn('flex gap-2', disabled && 'opacity-60')}>
        {Array.from({ length }, (_, i) => {
          const active = focused && !disabled && i === activeIndex
          return (
            <div
              key={i}
              className={cn(
                // The border colour eases between boxes as the active one moves (the width step stays instant).
                'flex h-14 min-w-0 flex-1 items-center justify-center bg-white text-2xl text-ink transition-colors',
                active ? 'border-2 border-primary' : invalid ? 'border border-ink' : 'border border-input',
              )}
            >
              {value[i]}
            </div>
          )
        })}
      </div>
      {/* Invisible, so the boxes draw the focus indicator. 16px text stops iOS zooming in on focus. */}
      <input
        id={id}
        name="code"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        value={value}
        onChange={onChange}
        onPaste={onPaste}
        onFocus={(e) => {
          setFocused(true)
          caretToEnd(e)
        }}
        onBlur={() => setFocused(false)}
        onClick={caretToEnd}
        onSelect={caretToEnd}
        disabled={disabled}
        required
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        className="absolute inset-0 size-full cursor-text text-base opacity-0 caret-transparent"
      />
    </div>
  )
}
