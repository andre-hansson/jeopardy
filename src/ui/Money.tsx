import { formatMoney } from '../game/format'

const STROKE = 'absolute h-[0.13em] w-[0.065em] bg-current [box-shadow:var(--tile-shadow,none)]'

/** The display font has no ₿, so this draws one from its B. Screen readers get plain text. */
export function Money({ amount }: { amount: number }) {
  const [sign, digits] = formatMoney(amount).split('₿')
  return (
    <span className="whitespace-nowrap">
      <span className="sr-only">{formatMoney(amount)}</span>
      <span aria-hidden="true">
        {sign}
        <span className="relative isolate mr-[0.03em] inline-block leading-none">
          <span className={`${STROKE} -z-10 top-[-0.03em] left-[0.12em]`} />
          <span className={`${STROKE} -z-10 top-[-0.03em] left-[0.25em]`} />
          B
          <span className={`${STROKE} top-[0.89em] left-[0.12em]`} />
          <span className={`${STROKE} top-[0.89em] left-[0.25em]`} />
        </span>
        {digits}
      </span>
    </span>
  )
}
