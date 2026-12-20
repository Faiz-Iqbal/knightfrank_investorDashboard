import { Sparkle } from 'lucide-react'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type Ref,
} from 'react'
import { AssistantGlow } from '@/components/AssistantGlow'
import { TryAskingMenu } from '@/components/TryAskingMenu'
import { Button } from '@/components/ui/button'
import { DESKTOP_QUERY, useMediaQuery } from '@/lib/useMediaQuery'

interface Props {
  disabled: boolean
  /** Once a thread exists the placeholder suggests a follow-up instead. */
  hasThread: boolean
  /** A reply is pending. The input stays usable, so focus is kept and the next question can be typed. */
  thinking: boolean
  /** Down over the cards when compact; up over the conversation when the bar is pinned at the bottom. */
  menuPlacement: 'up' | 'down'
  /** Upward only: the most height the menu may take before it scrolls inside. */
  menuMaxHeight?: number
  /** Returns false when the question was not taken; the typed text is then kept. */
  onAsk: (text: string) => boolean
  /** On the outer box, whose top is the top of the bar: the panel measures the menu's room from it. */
  ref?: Ref<HTMLDivElement>
}

export function AssistantBar({ disabled, hasThread, thinking, menuPlacement, menuMaxHeight, onAsk, ref }: Props) {
  const wide = useMediaQuery(DESKTOP_QUERY)
  const uid = useId()
  const inputId = `${uid}-input`
  const noteId = `${uid}-note`
  const menuId = `${uid}-menu`
  const [value, setValue] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // While thinking the menu stays closed, so Esc and aria-expanded follow what is actually shown.
  const showMenu = menuOpen && !disabled && !thinking
  // On a phone the long follow-up hint would be cut off, so it is shortened.
  const followUp = wide ? 'Ask a follow-up, for example “Only freehold”' : 'Ask a follow-up'
  const placeholder = hasThread ? followUp : 'Ask anything about these investments…'

  // A click anywhere outside the bar and its menu closes the menu. Listening only while open.
  useEffect(() => {
    if (!menuOpen) return
    const onDown = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [menuOpen])

  const run = (text: string) => {
    setMenuOpen(false)
    // useAssistant decides: while thinking it takes only "start again", so other text stays in the box.
    if (onAsk(text)) setValue('')
  }

  // The menu keeps focus on the input while pressed, so drop it here: the phone keyboard closes and the
  // reply is visible, as it was before when the menu button took the focus and then vanished.
  const pick = (text: string) => {
    run(text)
    inputRef.current?.blur()
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (value.trim()) run(value)
  }

  // Not while thinking, or the menu would pop open by itself the moment the reply lands.
  const openIfEmpty = () => {
    if (value === '' && !thinking) setMenuOpen(true)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !showMenu) return
    // This Esc was for the dropdown only: stop it reaching the listener that collapses the conversation.
    e.stopPropagation()
    setMenuOpen(false)
    inputRef.current?.focus()
  }

  // Tabbing out of the bar closes the menu; moving between the input and the menu does not.
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenuOpen(false)
  }

  return (
    <div ref={ref} className="flex flex-col gap-3">
      <div ref={boxRef} className="relative" onKeyDown={onKeyDown} onBlur={onBlur}>
        {/* The glow comes first and the form is relative (positioned), so the form and its focus
            outline paint over the glow. Without relative the glow would paint over the outline. */}
        <AssistantGlow />
        <form
          role="search"
          onSubmit={submit}
          className="relative flex h-14 items-center gap-3 border border-primary bg-white pr-2 pl-5 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-primary"
        >
          <Sparkle className="size-5 shrink-0 text-kf-red" aria-hidden="true" />
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            autoComplete="off"
            aria-describedby={noteId}
            aria-expanded={showMenu}
            aria-controls={menuId}
            disabled={disabled}
            value={value}
            placeholder={placeholder}
            onChange={(e) => {
              setValue(e.target.value)
              setMenuOpen(e.target.value === '' && !thinking)
            }}
            onFocus={openIfEmpty}
            onClick={openIfEmpty}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted disabled:opacity-60"
          />
          {/* White inset outline: the button is black, so the usual black outline would not show on it.
              aria-disabled, not disabled, while thinking: a disabled button would drop keyboard focus. */}
          <Button
            type="submit"
            disabled={disabled}
            aria-disabled={thinking || undefined}
            aria-describedby={thinking ? noteId : undefined}
            className="h-10 px-6 text-[14px] focus-visible:outline-white focus-visible:-outline-offset-4 aria-disabled:opacity-50 max-lg:h-11"
          >
            Ask
          </Button>
        </form>
        {showMenu && <TryAskingMenu id={menuId} placement={menuPlacement} maxHeight={menuMaxHeight} onPick={pick} />}
      </div>
      {/* Under the bar, chat-app style. relative z-10: the caption stays above the glow, so the glow
          never tints the text. */}
      <div className="relative z-10 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <label htmlFor={inputId} className="text-[13px] font-semibold">
          AI Assistant
        </label>
        {/* Also the reason the Ask button is unavailable while thinking: both point here. */}
        <span id={noteId} className="text-[13px] text-muted">
          {thinking ? 'Thinking. You can ask again in a moment.' : 'Simulated. Ask in plain English.'}
        </span>
      </div>
    </div>
  )
}
