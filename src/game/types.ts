export type Clue = { id: string; value: number; question: string; answer: string }
export type Category = { id: string; title: string; clues: Clue[] }
export type Team = { id: string; name: string; score: number }
