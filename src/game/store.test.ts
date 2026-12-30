import { beforeEach, expect, test } from 'vitest'
import { sampleBoard } from './sampleBoard'
import { useGame } from './store'

const game = () => useGame.getState()

beforeEach(() => {
  game().resetEverything()
  game().replaceBoard(sampleBoard())
  game().addTeam('Red')
  game().addTeam('Blue')
})

const firstClue = () => game().categories[0]!.clues[0]!
const scores = () => game().teams.map((t) => t.score)

test('scoring changes only that team and marks the clue as used', () => {
  game().scoreClue(firstClue().id, game().teams[0]!.id, -200)
  expect(scores()).toEqual([-200, 0])
  expect(game().usedClueIds).toEqual([firstClue().id])
})

test('new round zeroes scores and restores tiles, keeping teams and questions', () => {
  const { categories } = game()
  game().scoreClue(firstClue().id, game().teams[0]!.id, 200)
  game().newRound()
  expect(scores()).toEqual([0, 0])
  expect(game().usedClueIds).toEqual([])
  expect(game().teams.map((t) => t.name)).toEqual(['Red', 'Blue'])
  expect(game().categories).toEqual(categories)
})

test('reset everything clears the game, including what is stored', () => {
  game().resetEverything()
  const empty = { categories: [], teams: [], usedClueIds: [] }
  expect(game()).toMatchObject(empty)
  expect(JSON.parse(localStorage.getItem('jeopardy')!).state).toEqual(empty)
})

test('replacing the board keeps teams and scores', () => {
  game().scoreClue(firstClue().id, game().teams[0]!.id, 200)
  game().replaceBoard(sampleBoard())
  expect(scores()).toEqual([200, 0])
  expect(game().usedClueIds).toEqual([])
})

test('removing a category forgets its used clues', () => {
  game().setClueUsed(firstClue().id, true)
  game().removeCategory(game().categories[0]!.id)
  expect(game().usedClueIds).toEqual([])
})

test('moving a category reorders it and stops at the ends', () => {
  const titles = () => game().categories.map((c) => c.title)
  const [first, second, ...rest] = titles()
  const id = game().categories[0]!.id
  game().moveCategory(id, -1)
  expect(titles()).toEqual([first, second, ...rest])
  game().moveCategory(id, 1)
  expect(titles()).toEqual([second, first, ...rest])
  for (let i = 0; i < 10; i++) game().moveCategory(id, 1)
  expect(titles()).toEqual([second, ...rest, first])
})
