import { AnimatePresence } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useGame } from '../game/store'
import { Board } from './Board'
import { ClueModal, type Origin } from './ClueModal'
import { TeamCards } from './TeamCards'

export function BoardPage() {
  const categories = useGame((s) => s.categories)
  const [open, setOpen] = useState<{ clueId: string; origin: Origin } | null>(null)

  const category = categories.find((c) => c.clues.some((clue) => clue.id === open?.clueId))
  const clue = category?.clues.find((c) => c.id === open?.clueId)

  return (
    <main className="flex h-dvh flex-col gap-3 p-3">
      <h1 className="sr-only">Jeopardy</h1>
      {categories.length > 0 ? (
        <Board onOpen={(clueId, origin) => setOpen({ clueId, origin })} />
      ) : (
        <div className="grid flex-1 place-items-center bg-tile text-center">
          <div>
            <p className="tile-text font-display text-4xl uppercase">No questions yet</p>
            <Link to="/admin" className="mt-4 inline-block text-xl text-gold underline">
              Add questions in admin
            </Link>
          </div>
        </div>
      )}
      <TeamCards />
      <AnimatePresence>
        {open && category && clue && (
          <ClueModal
            key={clue.id}
            clue={clue}
            categoryTitle={category.title}
            origin={open.origin}
            onClose={() => setOpen(null)}
          />
        )}
      </AnimatePresence>
    </main>
  )
}
