import { type ChangeEvent, useRef, useState } from 'react'
import { parseBoardFile, serializeBoard } from '../game/boardFile'
import { sampleBoard } from '../game/sampleBoard'
import { useGame } from '../game/store'
import type { Category } from '../game/types'
import { Button } from '../ui/Button'
import type { Confirmation } from '../ui/ConfirmDialog'

const MAX_ERRORS_SHOWN = 8

export function BoardFileControls({ confirm }: { confirm: (confirmation: Confirmation) => void }) {
  const categories = useGame((s) => s.categories)
  const replaceBoard = useGame((s) => s.replaceBoard)
  const fileInput = useRef<HTMLInputElement>(null)
  const [errors, setErrors] = useState<string[]>([])

  const replace = (next: Category[], source: string) => {
    if (categories.length === 0) return replaceBoard(next)
    const clueCount = next.reduce((sum, category) => sum + category.clues.length, 0)
    confirm({
      title: 'Replace the board?',
      message: `${source} has ${next.length} categories and ${clueCount} clues. It replaces all current questions. Teams and scores are kept.`,
      confirmLabel: 'Replace board',
      onConfirm: () => replaceBoard(next),
    })
  }

  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    const result = parseBoardFile(await file.text())
    input.value = '' // Lets the same file be picked again after fixing it.
    setErrors(result.ok ? [] : result.errors)
    if (result.ok) replace(result.categories, file.name)
  }

  const exportFile = () => {
    const url = URL.createObjectURL(
      new Blob([serializeBoard(categories)], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    const today = new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD in local time
    link.download = `jeopardy-board-${today}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          aria-label="Board JSON file"
          className="hidden"
          onChange={importFile}
        />
        <Button onClick={() => fileInput.current?.click()}>Import JSON</Button>
        <Button onClick={exportFile} disabled={categories.length === 0}>
          Export JSON
        </Button>
        <Button onClick={() => replace(sampleBoard(), 'The sample board')}>Load sample board</Button>
      </div>
      {errors.length > 0 && (
        <div role="alert" className="border border-red-500 bg-red-950/60 p-4">
          <p className="font-semibold">The file was not imported. Your board is unchanged.</p>
          <ul className="mt-2 list-disc pl-5">
            {errors.slice(0, MAX_ERRORS_SHOWN).map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
          {errors.length > MAX_ERRORS_SHOWN && (
            <p className="mt-2">…and {errors.length - MAX_ERRORS_SHOWN} more.</p>
          )}
        </div>
      )}
    </div>
  )
}
