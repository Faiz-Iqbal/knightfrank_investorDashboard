import { useId, useState, type FormEvent } from 'react'
import { ModalConfirmation } from '@/components/ModalConfirmation'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { Advisor } from '@/types/property'

export function ContactAdvisorModal({ advisor }: { advisor: Advisor }) {
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const messageId = useId()

  if (sent) return <ModalConfirmation heading="Message Sent." />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (message.trim()) setSent(true)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <p className="text-[15px]">
        Your message goes to <span className="font-semibold text-kf-red">{advisor.name}</span>, {advisor.title}.
        <span className="block text-xs text-muted">
          Fictional advisor for demonstration. Nothing is sent or saved, so please do not enter real details.
        </span>
      </p>
      <div className="flex flex-col gap-2">
        <Label htmlFor={messageId}>Message</Label>
        <textarea
          id={messageId}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full resize-y border border-input bg-white p-3 text-[15px] text-ink placeholder:text-muted transition-colors hover:border-muted"
        />
      </div>
      <Button type="submit" className="self-start" disabled={!message.trim()}>
        Send
      </Button>
    </form>
  )
}
