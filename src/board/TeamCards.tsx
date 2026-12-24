import { motion } from 'motion/react'
import { Link } from 'react-router'
import { useGame } from '../game/store'
import { Money } from '../ui/Money'

export function TeamCards() {
  const teams = useGame((s) => s.teams)

  if (teams.length === 0) {
    return (
      <p className="bg-tile p-4 text-center text-lg">
        No teams yet.{' '}
        <Link to="/admin" className="text-gold underline">
          Add teams in admin
        </Link>
      </p>
    )
  }

  return (
    <ul
      aria-label="Scores"
      className="grid max-h-[35vh] shrink-0 grid-cols-[repeat(auto-fit,minmax(9rem,1fr))] gap-1.5 overflow-y-auto"
    >
      {teams.map((team) => (
        <li key={team.id} className="overflow-hidden bg-tile px-3 py-2 text-center font-display">
          <div className="tile-text truncate text-[clamp(1rem,1.6vw,2rem)] uppercase">
            {team.name || 'Unnamed'}
          </div>
          <motion.div
            key={team.score}
            initial={{ scale: 1.4 }}
            animate={{ scale: 1 }}
            className={`tile-text text-[clamp(1.5rem,3vw,4rem)] leading-tight ${
              team.score < 0 ? 'text-red-400' : 'text-gold'
            }`}
          >
            <Money amount={team.score} />
          </motion.div>
        </li>
      ))}
    </ul>
  )
}
