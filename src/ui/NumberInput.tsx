import { type ComponentProps, useState } from 'react'

type Props = Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type' | 'min'> & {
  value: number
  min?: number
  onChange: (value: number) => void
}

/** Allows half-typed text such as "" or "-", and only reports whole numbers in range. */
export function NumberInput({ value, min = -Infinity, onChange, ...props }: Props) {
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <input
      {...props}
      type="text"
      inputMode="numeric"
      value={draft ?? value}
      onChange={(event) => {
        const text = event.target.value
        setDraft(text)
        const number = Number(text)
        if (text.trim() !== '' && Number.isSafeInteger(number) && number >= min) onChange(number)
      }}
      onBlur={() => setDraft(null)}
    />
  )
}
