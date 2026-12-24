import { formatMoney } from '../game/format'
import { useGame } from '../game/store'
import { Money } from '../ui/Money'
import type { Origin } from './ClueModal'

export function Board({ onOpen }: { onOpen: (clueId: string, origin: Origin) => void }) {
  const categories = useGame((s) => s.categories)
  const usedClueIds = useGame((s) => s.usedClueIds)
  const rows = Math.max(1, ...categories.map((c) => c.clues.length))

  return (
    <div className="min-h-0 flex-1 overflow-auto">
      <div
        className="grid h-full gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${categories.length}, minmax(7.5rem, 1fr))`,
          gridTemplateRows: `minmax(4.5rem, 1.1fr) repeat(${rows}, minmax(3.5rem, 1fr))`,
        }}
      >
        {categories.map((category, column) => (
          <h2
            key={category.id}
            style={{ gridColumn: column + 1, gridRow: 1 }}
            className="tile-text mb-1.5 flex items-center justify-center overflow-hidden bg-tile p-2 text-center font-display text-[clamp(1rem,1.9vw,2.5rem)] leading-tight wrap-anywhere uppercase"
          >
            {category.title || 'Untitled'}
          </h2>
        ))}
        {categories.flatMap((category, column) =>
          Array.from({ length: rows }, (_, row) => {
            const position = { gridColumn: column + 1, gridRow: row + 2 }
            const clue = category.clues[row]
            if (!clue) {
              return <div key={`${category.id}-${row}`} style={position} className="bg-tile/40" />
            }
            const used = usedClueIds.includes(clue.id)
            return (
              <button
                key={clue.id}
                type="button"
                style={position}
                aria-label={`${category.title || 'Untitled'} for ${formatMoney(clue.value)}${used ? ', used' : ''}`}
                onClick={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect()
                  onOpen(clue.id, {
                    x: rect.x + rect.width / 2,
                    y: rect.y + rect.height / 2,
                    width: rect.width,
                    height: rect.height,
                  })
                }}
                className={`font-display text-[clamp(1.5rem,min(4.2vw,8vh),6rem)] leading-none transition-colors focus-visible:-outline-offset-4 ${
                  used
                    ? 'bg-tile/40 text-transparent hover:text-white/25 focus-visible:text-white/25'
                    : 'tile-text bg-tile text-gold hover:bg-tile-hover'
                }`}
              >
                <Money amount={clue.value} />
              </button>
            )
          }),
        )}
      </div>
    </div>
  )
}
