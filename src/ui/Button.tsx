import type { ComponentProps } from 'react'

const VARIANTS = {
  primary: 'bg-gold text-stage hover:brightness-110',
  secondary: 'bg-tile hover:bg-tile-hover',
  danger: 'bg-red-800 hover:bg-red-700',
}

type Props = ComponentProps<'button'> & { variant?: keyof typeof VARIANTS }

export function Button({ variant = 'secondary', className = '', ...props }: Props) {
  return (
    <button
      type="button"
      className={`px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
