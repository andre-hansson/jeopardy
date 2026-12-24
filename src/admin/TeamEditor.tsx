import { type FormEvent, useState } from 'react'
import { useGame } from '../game/store'
import { Button } from '../ui/Button'
import type { Confirmation } from '../ui/ConfirmDialog'
import { NumberInput } from '../ui/NumberInput'
import { inputClass } from './styles'

export function TeamEditor({ confirm }: { confirm: (confirmation: Confirmation) => void }) {
  const teams = useGame((s) => s.teams)
  const addTeam = useGame((s) => s.addTeam)
  const updateTeam = useGame((s) => s.updateTeam)
  const removeTeam = useGame((s) => s.removeTeam)
  const [name, setName] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return
    addTeam(name.trim())
    setName('')
  }

  return (
    <section aria-labelledby="teams-heading" className="space-y-4">
      <h2 id="teams-heading" className="font-display text-2xl text-gold uppercase">
        Teams
      </h2>
      <ul className="space-y-2">
        {teams.map((team) => (
          <li key={team.id} className="flex max-w-2xl gap-2">
            <input
              aria-label="Team name"
              className={inputClass}
              value={team.name}
              onChange={(event) => updateTeam(team.id, { name: event.target.value })}
            />
            <NumberInput
              aria-label={`Score for ${team.name}`}
              className={`${inputClass} max-w-28`}
              value={team.score}
              onChange={(score) => updateTeam(team.id, { score })}
            />
            <Button
              variant="danger"
              aria-label={`Remove ${team.name}`}
              onClick={() =>
                confirm({
                  title: 'Remove team?',
                  message: `${team.name || 'This team'} and its score will be removed.`,
                  confirmLabel: 'Remove team',
                  onConfirm: () => removeTeam(team.id),
                })
              }
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <form onSubmit={submit} className="flex max-w-2xl gap-2">
        <input
          aria-label="New team name"
          placeholder="Team or contestant name"
          className={inputClass}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Button type="submit" variant="primary" className="shrink-0" disabled={!name.trim()}>
          Add team
        </Button>
      </form>
    </section>
  )
}
