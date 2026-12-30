import { z } from 'zod'
import type { Category } from './types'

// Blank text is allowed so that a half-written board survives export and re-import.
const text = (name: string) => z.string(`${name} must be text`)

const imageUrl = (name: string) =>
  text(name)
    .optional()
    .transform((url) => url?.trim() || undefined)

const boardFileSchema = z.object(
  {
    categories: z
      .array(
        z.object(
          {
            title: text('title'),
            clues: z.array(
              z.object(
                {
                  value: z
                    .int('value must be a whole number')
                    .positive('value must be greater than 0'),
                  question: text('question'),
                  questionImage: imageUrl('questionImage'),
                  answer: text('answer'),
                  answerImage: imageUrl('answerImage'),
                },
                'must be an object',
              ),
              'clues must be a list',
            ),
          },
          'must be an object',
        ),
        'categories must be a list',
      )
      .min(1, 'there must be at least one category'),
  },
  'The file must contain an object with a "categories" list',
)

export type ParseResult = { ok: true; categories: Category[] } | { ok: false; errors: string[] }

/** Turns ['categories', 1, 'clues', 2, 'value'] into "Category 2, clue 3". */
function describePath(path: PropertyKey[]): string {
  const parts: string[] = []
  if (typeof path[1] === 'number') parts.push(`Category ${path[1] + 1}`)
  if (typeof path[3] === 'number') parts.push(`clue ${path[3] + 1}`)
  return parts.join(', ')
}

export function parseBoardFile(json: string): ParseResult {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch (error) {
    return { ok: false, errors: [`This is not valid JSON: ${(error as Error).message}`] }
  }

  const result = boardFileSchema.safeParse(data)
  if (!result.success) {
    return {
      ok: false,
      errors: result.error.issues.map((issue) => {
        const where = describePath(issue.path)
        return where ? `${where}: ${issue.message}` : issue.message
      }),
    }
  }

  return {
    ok: true,
    categories: result.data.categories.map((category) => ({
      id: crypto.randomUUID(),
      title: category.title,
      clues: category.clues.map((clue) => ({ id: crypto.randomUUID(), ...clue })),
    })),
  }
}

export function serializeBoard(categories: Category[]): string {
  return JSON.stringify(
    {
      categories: categories.map(({ title, clues }) => ({
        title,
        clues: clues.map(({ value, question, questionImage, answer, answerImage }) => ({
          value,
          question,
          questionImage,
          answer,
          answerImage,
        })),
      })),
    },
    null,
    2,
  )
}
