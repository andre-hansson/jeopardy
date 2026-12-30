import { expect, test } from 'vitest'
import { parseBoardFile, serializeBoard } from './boardFile'
import { sampleBoard } from './sampleBoard'

test('an exported board can be imported again', () => {
  const exported = serializeBoard(sampleBoard())
  const result = parseBoardFile(exported)
  if (!result.ok) throw new Error(result.errors.join())
  expect(serializeBoard(result.categories)).toBe(exported)
})

test('a half-written board survives export and import', () => {
  const draft = [{ id: 'c', title: '', clues: [{ id: 'q', value: 200, question: '', answer: '' }] }]
  expect(parseBoardFile(serializeBoard(draft)).ok).toBe(true)
})

test('errors say where the problem is', () => {
  const clue = { value: 200, question: 'q', answer: 'a' }
  const json = JSON.stringify({
    categories: [
      { title: 'A', clues: [clue] },
      { title: 'B', clues: [clue, { ...clue, value: '400' }, { value: -1, question: 'q' }] },
    ],
  })
  expect(parseBoardFile(json)).toEqual({
    ok: false,
    errors: [
      'Category 2, clue 2: value must be a whole number',
      'Category 2, clue 3: value must be greater than 0',
      'Category 2, clue 3: answer must be text',
    ],
  })
})

test.each(['not json', '[]', 'null', '{}', '{"categories":[]}'])('rejects %s', (json) => {
  expect(parseBoardFile(json).ok).toBe(false)
})

test('image URLs survive export and import, and blank ones are dropped', () => {
  const clue = { value: 200, question: '', questionImage: 'https://x.test/a.png', answer: 'a' }
  const json = JSON.stringify({ categories: [{ title: 'A', clues: [{ ...clue, answerImage: ' ' }] }] })
  const result = parseBoardFile(json)
  if (!result.ok) throw new Error(result.errors.join())
  expect(JSON.parse(serializeBoard(result.categories)).categories[0].clues).toEqual([clue])
})
