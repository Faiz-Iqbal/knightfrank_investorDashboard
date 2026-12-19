import { Search } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent } from 'react'
import { TryAskingMenu } from '@/components/TryAskingMenu'
import { Button } from '@/components/ui/button'

interface Props {
  disabled: boolean
  /** Once a thread exists the placeholder suggests a follow-up instead. */
  hasThread: boolean
  onAsk: (text: string) => void
}

export function AssistantBar({ disabled, hasThread, onAsk }: Props) {
  const uid = useId()
  const inputId = `${uid}-input`
  const noteId = `${uid}-note`
  const menuId = `${uid}-menu`
  const [value, setValue] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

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
    onAsk(text)
    setValue('')
    setMenuOpen(false)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (value.trim()) run(value)
  }

  const openIfEmpty = () => {
    if (value === '') setMenuOpen(true)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !menuOpen) return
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
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <label htmlFor={inputId} className="text-[13px] font-semibold">
          AI Assistant
        </label>
        <span id={noteId} className="text-[13px] text-muted">
          Simulated. Ask in plain English.
        </span>
      </div>
      <div ref={boxRef} className="relative" onKeyDown={onKeyDown} onBlur={onBlur}>
        <form
          role="search"
          onSubmit={submit}
          className="flex h-14 items-center gap-3 border border-primary bg-white pr-2 pl-5 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-primary"
        >
          <Search className="size-5 shrink-0 text-ink" aria-hidden="true" />
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            autoComplete="off"
            aria-describedby={noteId}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            disabled={disabled}
            value={value}
            placeholder={hasThread ? 'Ask a follow-up, for example “Only freehold”' : 'Ask anything about these investments…'}
            onChange={(e) => {
              setValue(e.target.value)
              setMenuOpen(e.target.value === '')
            }}
            onFocus={openIfEmpty}
            onClick={openIfEmpty}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted disabled:opacity-60"
          />
          {/* White inset outline: the button is black, so the usual black outline would not show on it. */}
          <Button
            type="submit"
            disabled={disabled}
            className="h-10 px-6 text-[14px] focus-visible:outline-white focus-visible:-outline-offset-4 max-lg:h-11"
          >
            Ask
          </Button>
        </form>
        {menuOpen && !disabled && <TryAskingMenu id={menuId} onPick={run} />}
      </div>
    </div>
  )
}
