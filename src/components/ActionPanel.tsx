import { Check } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { AccessRequestModal } from '@/components/AccessRequestModal'
import { ContactAdvisorModal } from '@/components/ContactAdvisorModal'
import { MemorandumModal } from '@/components/MemorandumModal'
import { Modal } from '@/components/Modal'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Property } from '@/types/property'

type ModalName = 'memorandum' | 'access' | 'contact'

// Long labels wrap inside the 360px panel instead of overflowing it.
const actionClass = 'h-auto min-h-12 w-full px-4 py-3 text-center'

// The page gives this a key per property, so the access request (memory only) starts again per record.
export function ActionPanel({ property: p, className }: { property: Property; className?: string }) {
  const [openModal, setOpenModal] = useState<ModalName | null>(null)
  const [accessRequested, setAccessRequested] = useState(false)
  // True when the memorandum handed over to the access request, so the page stays dimmed between them.
  const [handedOver, setHandedOver] = useState(false)
  // The panel button that started the flow. Focus returns to it however the modal closes.
  const openerRef = useRef<HTMLButtonElement | null>(null)

  // Parent effects run after child effects, so this runs once the dialog has closed.
  useEffect(() => {
    if (openModal === null) openerRef.current?.focus()
  }, [openModal])

  const open = (name: ModalName) => (e: MouseEvent<HTMLButtonElement>) => {
    openerRef.current = e.currentTarget
    setHandedOver(false)
    setOpenModal(name)
  }
  const handOverToAccess = () => {
    setHandedOver(true)
    setOpenModal('access')
  }
  const close = () => setOpenModal(null)

  // One primary button per view: Request Access leads on confidential records, Download on the rest.
  const download = (
    <Button key="download" variant={p.confidential ? 'secondary' : 'primary'} className={actionClass} onClick={open('memorandum')}>
      Download Investment Memorandum
    </Button>
  )
  const access = (
    <Button key="access" variant={p.confidential ? 'primary' : 'secondary'} className={actionClass} onClick={open('access')}>
      Request Access / Sign NDA
    </Button>
  )

  return (
    <aside aria-labelledby="next-steps" className={cn('flex flex-col gap-4 border border-border bg-white p-6', className)}>
      <h2 id="next-steps" className="text-lg font-bold">
        Next Steps
      </h2>
      <div className="flex flex-col gap-3">{p.confidential ? [access, download] : [download, access]}</div>
      <Button variant="text" className="min-h-11 self-start lg:min-h-0" onClick={open('contact')}>
        Speak to Knight Frank
      </Button>
      {accessRequested && (
        <p className="flex animate-fade-in items-center gap-2 border-t border-border pt-4 text-sm text-muted">
          <Check className="size-4" aria-hidden="true" />
          Access requested
        </p>
      )}

      <Modal open={openModal === 'memorandum'} title="Download Investment Memorandum" onClose={close}>
        <MemorandumModal
          propertyName={p.name}
          accessRequested={accessRequested}
          onRequestAccess={handOverToAccess}
        />
      </Modal>
      <Modal
        open={openModal === 'access'}
        title="Request Access / Sign NDA"
        onClose={close}
        fadeBackdrop={!handedOver}
      >
        <AccessRequestModal requested={accessRequested} onConfirm={() => setAccessRequested(true)} />
      </Modal>
      <Modal open={openModal === 'contact'} title="Speak to Knight Frank" onClose={close}>
        <ContactAdvisorModal advisor={p.advisor} />
      </Modal>
    </aside>
  )
}
