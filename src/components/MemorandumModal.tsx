import { Button } from '@/components/ui/button'

interface Props {
  propertyName: string
  accessRequested: boolean
  onRequestAccess: () => void
}

// No file is produced: the memorandum is only offered through the access request.
export function MemorandumModal({ propertyName, accessRequested, onRequestAccess }: Props) {
  return (
    <>
      <p className="text-[15px]">
        The Investment Memorandum for {propertyName} is prepared for approved investors. It is shared once your
        access request has been approved.
      </p>
      {accessRequested ? (
        <p className="text-sm text-muted">Access requested. No file is downloaded in this prototype.</p>
      ) : (
        <>
          <p className="text-sm text-muted">No file is downloaded in this prototype.</p>
          <Button type="button" className="self-start" onClick={onRequestAccess}>
            Request Access
          </Button>
        </>
      )}
    </>
  )
}
