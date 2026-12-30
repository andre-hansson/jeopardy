import { useState } from 'react'

type Props = { src: string; alt: string; className?: string }

/** Render with key={src} so that a new URL gets a fresh chance to load. */
export function ClueImage({ src, alt, className = '' }: Props) {
  const [failed, setFailed] = useState(false)
  if (failed) return <p className="font-sans text-base text-red-300">The image could not be loaded</p>
  return (
    <img
      src={src}
      alt={alt}
      // Some sites refuse images when they can see that another site is embedding them.
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-contain ${className}`}
    />
  )
}
