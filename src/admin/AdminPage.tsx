import { useState } from 'react'
import { Link } from 'react-router'
import { useGame } from '../game/store'
import { Button } from '../ui/Button'
import { type Confirmation, ConfirmDialog } from '../ui/ConfirmDialog'
import { BoardFileControls } from './BoardFileControls'
import { QuestionEditor } from './QuestionEditor'
import { TeamEditor } from './TeamEditor'

export function AdminPage() {
  const newRound = useGame((s) => s.newRound)
  const resetEverything = useGame((s) => s.resetEverything)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)

  return (
    <main className="mx-auto max-w-6xl space-y-10 p-4 pb-20 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl uppercase">Admin</h1>
          <p className="text-white/70">Changes are saved automatically in this browser.</p>
        </div>
        <Link to="/" className="bg-gold px-4 py-2 font-semibold text-stage hover:brightness-110">
          Go to board
        </Link>
      </header>

      <section aria-labelledby="game-heading" className="space-y-4">
        <h2 id="game-heading" className="font-display text-2xl text-gold uppercase">
          Game
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() =>
              setConfirmation({
                title: 'Start a new round?',
                message:
                  'All scores go back to zero and every tile returns to the board. Teams and questions are kept.',
                confirmLabel: 'New round',
                onConfirm: newRound,
              })
            }
          >
            New round
          </Button>
          <Button
            variant="danger"
            onClick={() =>
              setConfirmation({
                title: 'Reset everything?',
                message:
                  'This deletes all teams, scores and questions. Export the board first if you want to keep it.',
                confirmLabel: 'Reset everything',
                onConfirm: resetEverything,
              })
            }
          >
            Reset everything
          </Button>
        </div>
      </section>

      <TeamEditor confirm={setConfirmation} />

      <section aria-labelledby="questions-heading" className="space-y-4">
        <h2 id="questions-heading" className="font-display text-2xl text-gold uppercase">
          Questions
        </h2>
        <BoardFileControls confirm={setConfirmation} />
        <QuestionEditor confirm={setConfirmation} />
      </section>

      {confirmation && <ConfirmDialog {...confirmation} onClose={() => setConfirmation(null)} />}
    </main>
  )
}
