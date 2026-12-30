export type Clue = {
  id: string
  value: number
  question: string
  /** Image URL, shown together with the question text. */
  questionImage?: string
  answer: string
  answerImage?: string
}
export type Category = { id: string; title: string; clues: Clue[] }
export type Team = { id: string; name: string; score: number }
