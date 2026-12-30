import { useState } from 'react'
import { ClueImage } from '../ui/ClueImage'
import { inputClass } from './styles'

type Props = { label: string; value?: string; onChange: (value: string | undefined) => void }

export function ImageField({ label, value, onChange }: Props) {
  const [adding, setAdding] = useState(false)

  if (!value && !adding) {
    return (
      <button
        type="button"
        aria-label={`Add ${label.toLowerCase()}`}
        onClick={() => setAdding(true)}
        className="text-sm text-white/60 underline hover:text-white"
      >
        Add image
      </button>
    )
  }

  return (
    <div className="space-y-2">
      <input
        aria-label={`${label} URL`}
        placeholder="https://… (leave empty for no image)"
        autoFocus={adding}
        className={`${inputClass} text-sm`}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value.trim() || undefined)}
        onFocus={() => setAdding(true)}
        onBlur={() => setAdding(false)}
      />
      {value && <ClueImage key={value} src={value} alt={`${label} preview`} className="max-h-24" />}
    </div>
  )
}
