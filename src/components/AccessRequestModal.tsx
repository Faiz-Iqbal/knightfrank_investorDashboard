import { useState, type FormEvent } from 'react'
import { ModalConfirmation } from '@/components/ModalConfirmation'
import { Button } from '@/components/ui/button'

interface Props {
  requested: boolean
  onConfirm: () => void
}

const NDA_POINTS = [
  'Information about this opportunity is confidential and is shared only so you can evaluate it.',
  'You will not copy it or pass it outside your organisation without written consent from Knight Frank.',
  'You will not contact the vendor, tenants or site staff directly.',
  'The undertaking lasts two years from the date of signing.',
]

export function AccessRequestModal({ requested, onConfirm }: Props) {
  const [agreed, setAgreed] = useState(false)

  if (requested) return <ModalConfirmation heading="Access Requested." />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (agreed) onConfirm()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h3 className="text-[15px] font-semibold">Non-Disclosure Agreement Summary</h3>
        <ul className="flex list-[square] flex-col gap-1.5 pl-5 text-[15px] marker:text-muted">
          {NDA_POINTS.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="text-xs text-muted">A mock summary for this prototype, not a legal document.</p>
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="size-4 accent-primary"
        />
        I have read and agree
      </label>
      <Button type="submit" className="self-start" disabled={!agreed}>
        Confirm
      </Button>
    </form>
  )
}
