import { useEffect, useRef } from 'react'
import { Button } from './Button'

export type Confirmation = {
  title: string
  message: string
  confirmLabel: string
  onConfirm: () => void
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: Confirmation & { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="confirm-title"
      className="m-auto w-[min(28rem,90vw)] border border-white/20 bg-stage p-6 text-white backdrop:bg-black/70"
    >
      <h2 id="confirm-title" className="font-display text-2xl uppercase">
        {title}
      </h2>
      <p className="mt-2 text-white/80">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="danger"
          onClick={() => {
            onConfirm()
            onClose()
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
