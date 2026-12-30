import { flushSync } from 'react-dom'
import { useGame } from '../game/store'
import { Button } from '../ui/Button'
import type { Confirmation } from '../ui/ConfirmDialog'
import { NumberInput } from '../ui/NumberInput'
import { ImageField } from './ImageField'
import { inputClass } from './styles'

export function QuestionEditor({ confirm }: { confirm: (confirmation: Confirmation) => void }) {
  const categories = useGame((s) => s.categories)
  const addCategory = useGame((s) => s.addCategory)
  const renameCategory = useGame((s) => s.renameCategory)
  const moveCategory = useGame((s) => s.moveCategory)
  const removeCategory = useGame((s) => s.removeCategory)
  const addClue = useGame((s) => s.addClue)
  const updateClue = useGame((s) => s.updateClue)
  const removeClue = useGame((s) => s.removeClue)

  // Keeps the moved card under the pointer, so the same button can be pressed repeatedly.
  const move = (button: HTMLButtonElement, categoryId: string, step: -1 | 1) => {
    const before = button.getBoundingClientRect().top
    flushSync(() => moveCategory(categoryId, step))
    window.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: 'instant' })
    button.focus({ preventScroll: true })
  }

  const incomplete = categories
    .flatMap((c) => c.clues)
    .filter(
      (clue) =>
        !(clue.question.trim() || clue.questionImage) || !(clue.answer.trim() || clue.answerImage),
    ).length

  return (
    <div className="space-y-4">
      {incomplete > 0 && (
        <p className="text-gold">
          {incomplete} {incomplete === 1 ? 'clue is' : 'clues are'} missing a question or answer.
        </p>
      )}
      {categories.map((category, index) => (
        <article key={category.id} className="space-y-3 border border-white/15 bg-tile/25 p-4">
          <div className="flex flex-wrap gap-2">
            <input
              aria-label="Category title"
              placeholder="Category title"
              className={`${inputClass} min-w-0 flex-1 basis-full sm:basis-60 text-lg font-semibold`}
              value={category.title}
              onChange={(event) => renameCategory(category.id, event.target.value)}
            />
            <Button
              aria-label={`Move ${category.title || 'untitled category'} earlier`}
              title="Move earlier (left on the board)"
              disabled={index === 0}
              onClick={(event) => move(event.currentTarget, category.id, -1)}
            >
              ↑
            </Button>
            <Button
              aria-label={`Move ${category.title || 'untitled category'} later`}
              title="Move later (right on the board)"
              disabled={index === categories.length - 1}
              onClick={(event) => move(event.currentTarget, category.id, 1)}
            >
              ↓
            </Button>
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
              <li key={clue.id} className="grid gap-2 md:grid-cols-[6rem_3fr_2fr_auto] md:items-start">
                <NumberInput
                  aria-label="Value"
                  min={1}
                  className={inputClass}
                  value={clue.value}
                  onChange={(value) => updateClue(clue.id, { value })}
                />
                <div>
                  <textarea
                    aria-label="Question"
                    placeholder="Question (shown first)"
                    rows={1}
                    className={`${inputClass} field-sizing-content`}
                    value={clue.question}
                    onChange={(event) => updateClue(clue.id, { question: event.target.value })}
                  />
                  <ImageField
                    label="Question image"
                    value={clue.questionImage}
                    onChange={(questionImage) => updateClue(clue.id, { questionImage })}
                  />
                </div>
                <div>
                  <textarea
                    aria-label="Answer"
                    placeholder="Answer (revealed after)"
                    rows={1}
                    className={`${inputClass} field-sizing-content`}
                    value={clue.answer}
                    onChange={(event) => updateClue(clue.id, { answer: event.target.value })}
                  />
                  <ImageField
                    label="Answer image"
                    value={clue.answerImage}
                    onChange={(answerImage) => updateClue(clue.id, { answerImage })}
                  />
                </div>
                <Button
                  aria-label={`Remove clue worth ${clue.value}`}
                  onClick={() => {
                    const { question, questionImage, answer, answerImage } = clue
                    if (!(question || questionImage || answer || answerImage)) {
                      return removeClue(clue.id)
                    }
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
