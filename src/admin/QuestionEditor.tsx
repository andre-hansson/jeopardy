import { useGame } from '../game/store'
import { Button } from '../ui/Button'
import type { Confirmation } from '../ui/ConfirmDialog'
import { NumberInput } from '../ui/NumberInput'
import { inputClass } from './styles'

export function QuestionEditor({ confirm }: { confirm: (confirmation: Confirmation) => void }) {
  const categories = useGame((s) => s.categories)
  const addCategory = useGame((s) => s.addCategory)
  const renameCategory = useGame((s) => s.renameCategory)
  const removeCategory = useGame((s) => s.removeCategory)
  const addClue = useGame((s) => s.addClue)
  const updateClue = useGame((s) => s.updateClue)
  const removeClue = useGame((s) => s.removeClue)

  const incomplete = categories
    .flatMap((c) => c.clues)
    .filter((clue) => !clue.question.trim() || !clue.answer.trim()).length

  return (
    <div className="space-y-4">
      {incomplete > 0 && (
        <p className="text-gold">
          {incomplete} {incomplete === 1 ? 'clue is' : 'clues are'} missing a question or answer.
        </p>
      )}
      {categories.map((category) => (
        <article key={category.id} className="space-y-3 border border-white/15 bg-tile/25 p-4">
          <div className="flex gap-2">
            <input
              aria-label="Category title"
              placeholder="Category title"
              className={`${inputClass} text-lg font-semibold`}
              value={category.title}
              onChange={(event) => renameCategory(category.id, event.target.value)}
            />
            <Button
              variant="danger"
              className="shrink-0"
              onClick={() =>
                confirm({
                  title: 'Remove category?',
                  message: `${category.title || 'This category'} and its ${category.clues.length} clues will be deleted.`,
                  confirmLabel: 'Remove category',
                  onConfirm: () => removeCategory(category.id),
                })
              }
            >
              Remove category
            </Button>
          </div>
          <ul className="space-y-4 md:space-y-2">
            {category.clues.map((clue) => (
              <li key={clue.id} className="grid gap-2 md:grid-cols-[6rem_3fr_2fr_auto]">
                <NumberInput
                  aria-label="Value"
                  min={1}
                  className={inputClass}
                  value={clue.value}
                  onChange={(value) => updateClue(clue.id, { value })}
                />
                <textarea
                  aria-label="Question"
                  placeholder="Question (shown first)"
                  rows={1}
                  className={`${inputClass} field-sizing-content`}
                  value={clue.question}
                  onChange={(event) => updateClue(clue.id, { question: event.target.value })}
                />
                <textarea
                  aria-label="Answer"
                  placeholder="Answer (revealed after)"
                  rows={1}
                  className={`${inputClass} field-sizing-content`}
                  value={clue.answer}
                  onChange={(event) => updateClue(clue.id, { answer: event.target.value })}
                />
                <Button
                  aria-label={`Remove clue worth ${clue.value}`}
                  onClick={() => {
                    if (!clue.question && !clue.answer) return removeClue(clue.id)
                    confirm({
                      title: 'Remove clue?',
                      message: `The ${clue.value} clue in ${category.title || 'this category'} will be deleted.`,
                      confirmLabel: 'Remove clue',
                      onConfirm: () => removeClue(clue.id),
                    })
                  }}
                >
                  ✕
                </Button>
              </li>
            ))}
          </ul>
          <Button onClick={() => addClue(category.id)}>Add clue</Button>
        </article>
      ))}
      <Button variant="primary" onClick={addCategory}>
        Add category
      </Button>
    </div>
  )
}
