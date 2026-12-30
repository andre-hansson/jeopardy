import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { sampleBoard } from './sampleBoard'
import type { Category, Clue, Team } from './types'

const STORAGE_KEY = 'jeopardy'
const DEFAULT_VALUES = [200, 400, 600, 800, 1000]

type GameData = {
  categories: Category[]
  teams: Team[]
  usedClueIds: string[]
}

type GameActions = {
  replaceBoard: (categories: Category[]) => void
  addCategory: () => void
  renameCategory: (categoryId: string, title: string) => void
  /** Moves a category one step: -1 is left on the board, 1 is right. */
  moveCategory: (categoryId: string, step: -1 | 1) => void
  removeCategory: (categoryId: string) => void
  addClue: (categoryId: string) => void
  updateClue: (clueId: string, changes: Partial<Omit<Clue, 'id'>>) => void
  removeClue: (clueId: string) => void
  addTeam: (name: string) => void
  updateTeam: (teamId: string, changes: Partial<Omit<Team, 'id'>>) => void
  removeTeam: (teamId: string) => void
  /** Adjusts a team's score for a clue. A scored clue always counts as used. */
  scoreClue: (clueId: string, teamId: string, delta: number) => void
  setClueUsed: (clueId: string, used: boolean) => void
  newRound: () => void
  resetEverything: () => void
}

const newClue = (value: number): Clue => ({
  id: crypto.randomUUID(),
  value,
  question: '',
  answer: '',
})

const withUsed = (ids: string[], clueId: string, used: boolean) => {
  const others = ids.filter((id) => id !== clueId)
  return used ? [...others, clueId] : others
}

export const useGame = create<GameData & GameActions>()(
  persist(
    (set) => ({
      categories: sampleBoard(),
      teams: [],
      usedClueIds: [],

      replaceBoard: (categories) => set({ categories, usedClueIds: [] }),

      addCategory: () =>
        set((s) => ({
          categories: [
            ...s.categories,
            { id: crypto.randomUUID(), title: '', clues: DEFAULT_VALUES.map(newClue) },
          ],
        })),

      renameCategory: (categoryId, title) =>
        set((s) => ({
          categories: s.categories.map((c) => (c.id === categoryId ? { ...c, title } : c)),
        })),

      moveCategory: (categoryId, step) =>
        set((s) => {
          const from = s.categories.findIndex((c) => c.id === categoryId)
          const moved = s.categories[from]
          const to = from + step
          if (!moved || to < 0 || to >= s.categories.length) return s
          return { categories: s.categories.toSpliced(from, 1).toSpliced(to, 0, moved) }
        }),

      removeCategory: (categoryId) =>
        set((s) => {
          const removed = s.categories.find((c) => c.id === categoryId)?.clues.map((c) => c.id) ?? []
          return {
            categories: s.categories.filter((c) => c.id !== categoryId),
            usedClueIds: s.usedClueIds.filter((id) => !removed.includes(id)),
          }
        }),

      addClue: (categoryId) =>
        set((s) => ({
          categories: s.categories.map((c) =>
            c.id === categoryId
              ? { ...c, clues: [...c.clues, newClue((c.clues.at(-1)?.value ?? 0) + 200)] }
              : c,
          ),
        })),

      updateClue: (clueId, changes) =>
        set((s) => ({
          categories: s.categories.map((c) => ({
            ...c,
            clues: c.clues.map((clue) => (clue.id === clueId ? { ...clue, ...changes } : clue)),
          })),
        })),

      removeClue: (clueId) =>
        set((s) => ({
          categories: s.categories.map((c) => ({
            ...c,
            clues: c.clues.filter((clue) => clue.id !== clueId),
          })),
          usedClueIds: withUsed(s.usedClueIds, clueId, false),
        })),

      addTeam: (name) =>
        set((s) => ({ teams: [...s.teams, { id: crypto.randomUUID(), name, score: 0 }] })),

      updateTeam: (teamId, changes) =>
        set((s) => ({ teams: s.teams.map((t) => (t.id === teamId ? { ...t, ...changes } : t)) })),

      removeTeam: (teamId) => set((s) => ({ teams: s.teams.filter((t) => t.id !== teamId) })),

      scoreClue: (clueId, teamId, delta) =>
        set((s) => ({
          teams: s.teams.map((t) => (t.id === teamId ? { ...t, score: t.score + delta } : t)),
          usedClueIds: withUsed(s.usedClueIds, clueId, true),
        })),

      setClueUsed: (clueId, used) =>
        set((s) => ({ usedClueIds: withUsed(s.usedClueIds, clueId, used) })),

      newRound: () =>
        set((s) => ({ teams: s.teams.map((t) => ({ ...t, score: 0 })), usedClueIds: [] })),

      resetEverything: () => set({ categories: [], teams: [], usedClueIds: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      partialize: ({ categories, teams, usedClueIds }): GameData => ({
        categories,
        teams,
        usedClueIds,
      }),
    },
  ),
)

/** Storage events only fire in *other* tabs, so this keeps the board and admin tabs in step. */
export function syncAcrossTabs() {
  // Save the initial board now, so its generated ids match in every tab.
  if (localStorage.getItem(STORAGE_KEY) === null) useGame.setState({})
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && event.newValue !== null) void useGame.persist.rehydrate()
  })
}
