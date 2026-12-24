import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { formatMoney } from '../game/format'
import { useGame } from '../game/store'
import type { Clue } from '../game/types'
import { Money } from '../ui/Money'

/** Center and size of the tile the modal grows out of, in viewport pixels. */
export type Origin = { x: number; y: number; width: number; height: number }

type Verdict = 1 | -1

type Props = { clue: Clue; categoryTitle: string; origin: Origin; onClose: () => void }

export function ClueModal({ clue, categoryTitle, origin, onClose }: Props) {
  const teams = useGame((s) => s.teams)
  const scoreClue = useGame((s) => s.scoreClue)
  const setClueUsed = useGame((s) => s.setClueUsed)

  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [wasUsed] = useState(() => useGame.getState().usedClueIds.includes(clue.id))
  const [revealed, setRevealed] = useState(false)
  const [verdicts, setVerdicts] = useState<Record<string, Verdict | undefined>>({})

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    panelRef.current?.focus()
  }, [])

  const judge = (teamId: string, verdict: Verdict) => {
    const previous = verdicts[teamId]
    // Pressing the same button again takes the verdict back.
    const next = previous === verdict ? undefined : verdict
    scoreClue(clue.id, teamId, ((next ?? 0) - (previous ?? 0)) * clue.value)
    setVerdicts({ ...verdicts, [teamId]: next })
  }

  const finish = (used: boolean) => {
    setClueUsed(clue.id, used)
    onClose()
  }

  // Leaving early only spends the tile if somebody was scored on it.
  const dismiss = () => finish(wasUsed || Object.values(verdicts).some(Boolean))

  const fromTile = {
    x: origin.x - window.innerWidth / 2,
    y: origin.y - window.innerHeight / 2,
    scaleX: origin.width / (window.innerWidth * 0.9),
    scaleY: origin.height / (window.innerHeight * 0.88),
    opacity: 0.4,
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={`${categoryTitle || 'Untitled'} for ${formatMoney(clue.value)}`}
      onCancel={(event) => {
        event.preventDefault()
        dismiss()
      }}
      className="m-0 grid h-dvh max-h-none w-screen max-w-none place-items-center overflow-hidden bg-transparent text-white backdrop:bg-transparent"
    >
      <motion.div
        className="absolute inset-0 bg-black/70"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={dismiss}
      />
      <motion.div
        ref={panelRef}
        tabIndex={-1}
        initial={fromTile}
        animate={{ x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1 }}
        exit={{ ...fromTile, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex h-[88dvh] w-[90vw] flex-col bg-tile p-4 shadow-2xl outline-none sm:p-8"
      >
        <header className="tile-text flex items-baseline justify-between gap-4 font-display text-[clamp(1.25rem,2.4vw,2.5rem)] uppercase">
          <span className="truncate">{categoryTitle || 'Untitled'}</span>
          <span className="text-gold">
            <Money amount={clue.value} />
          </span>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto py-4 text-center font-clue">
          <div className="m-auto max-w-[24em] text-[clamp(1.5rem,min(4vw,7vh),4.5rem)] leading-snug">
            <p className="tile-text text-balance wrap-anywhere whitespace-pre-line">
              {clue.question || 'This clue has no question yet'}
            </p>
            <div aria-live="polite">
              {revealed && (
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="tile-text mt-[0.7em] text-balance wrap-anywhere whitespace-pre-line text-gold"
                >
                  {clue.answer || 'This clue has no answer yet'}
                </motion.p>
              )}
            </div>
          </div>
        </div>

        {teams.length > 0 && (
          <ul className="mb-4 flex max-h-[30vh] flex-wrap justify-center gap-2 overflow-y-auto p-1">
            {teams.map((team) => {
              const name = team.name || 'Unnamed'
              return (
                <li key={team.id} className="flex items-center gap-2 bg-stage/60 p-2">
                  <button
                    type="button"
                    aria-label={`${name} wrong, subtract ${formatMoney(clue.value)}`}
                    aria-pressed={verdicts[team.id] === -1}
                    onClick={() => judge(team.id, -1)}
                    className="size-11 bg-red-800 text-2xl font-bold hover:bg-red-700 aria-pressed:bg-red-500 aria-pressed:ring-2 aria-pressed:ring-white"
                  >
                    −
                  </button>
                  <div className="min-w-24 text-center font-display leading-tight">
                    <div className="max-w-40 truncate uppercase">{name}</div>
                    <div className={team.score < 0 ? 'text-red-400' : 'text-gold'}>
                      <Money amount={team.score} />
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`${name} correct, add ${formatMoney(clue.value)}`}
                    aria-pressed={verdicts[team.id] === 1}
                    onClick={() => judge(team.id, 1)}
                    className="size-11 bg-green-800 text-2xl font-bold hover:bg-green-700 aria-pressed:bg-green-500 aria-pressed:ring-2 aria-pressed:ring-white"
                  >
                    +
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <footer className="flex flex-wrap justify-center gap-3 font-display text-xl uppercase">
          <button
            type="button"
            onClick={() => setRevealed(!revealed)}
            className="border-2 border-gold px-6 py-2 text-gold hover:bg-gold hover:text-stage"
          >
            {revealed ? 'Hide answer' : 'Show answer'}
          </button>
          {wasUsed && (
            <button
              type="button"
              onClick={() => finish(false)}
              className="border-2 border-white/50 px-6 py-2 hover:bg-white/10"
            >
              Put back on board
            </button>
          )}
          <button
            type="button"
            onClick={() => finish(true)}
            className="border-2 border-gold bg-gold px-6 py-2 text-stage hover:brightness-110"
          >
            Done
          </button>
        </footer>
      </motion.div>
    </dialog>
  )
}
