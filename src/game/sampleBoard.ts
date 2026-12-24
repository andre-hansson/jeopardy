import type { Category } from './types'

const SAMPLE: Record<string, [question: string, answer: string][]> = {
  Science: [
    ['This planet is the largest in our solar system', 'What is Jupiter?'],
    ['Its chemical symbol is Au', 'What is gold?'],
    ['Plants use this process to turn sunlight into energy', 'What is photosynthesis?'],
    ['This is the most abundant gas in Earth’s atmosphere', 'What is nitrogen?'],
    ['This particle carries the electromagnetic force', 'What is a photon?'],
  ],
  Geography: [
    ['This is the capital of Australia', 'What is Canberra?'],
    ['It is the largest hot desert in the world', 'What is the Sahara?'],
    ['Mount Kilimanjaro is found in this country', 'What is Tanzania?'],
    ['This is the smallest country in the world by area', 'What is Vatican City?'],
    ['This strait separates Asia from North America', 'What is the Bering Strait?'],
  ],
  History: [
    ['The Berlin Wall fell in this year', 'What is 1989?'],
    ['He was the first person to walk on the Moon', 'Who is Neil Armstrong?'],
    ['The Titanic sank in this ocean', 'What is the Atlantic?'],
    ['This 1215 document limited the power of the English king', 'What is Magna Carta?'],
    ['Constantinople fell to this empire in 1453', 'What is the Ottoman Empire?'],
  ],
  'Movies & TV': [
    ['He directed Jaws, E.T. and Jurassic Park', 'Who is Steven Spielberg?'],
    ['This fictional continent is home to Winterfell', 'What is Westeros?'],
    ['This 1995 film was Pixar’s first feature', 'What is Toy Story?'],
    ['Walter White taught this subject in Breaking Bad', 'What is chemistry?'],
    ['This Korean film won the Oscar for Best Picture in 2020', 'What is Parasite?'],
  ],
  'Food & Drink': [
    ['This fruit is the main ingredient in guacamole', 'What is avocado?'],
    ['Paella comes from this country', 'What is Spain?'],
    ['Tofu is made from these beans', 'What are soybeans?'],
    ['This spice, the world’s costliest by weight, comes from a crocus', 'What is saffron?'],
    ['This Japanese stock is often made with kombu and bonito flakes', 'What is dashi?'],
  ],
  Technology: [
    ['In a web address, WWW stands for this', 'What is World Wide Web?'],
    ['This company makes the iPhone', 'What is Apple?'],
    ['Linus Torvalds created this version control system in 2005', 'What is Git?'],
    ['It is the number of bits in a byte', 'What is eight?'],
    ['She wrote notes on the Analytical Engine in the 1840s', 'Who is Ada Lovelace?'],
  ],
}

export const sampleBoard = (): Category[] =>
  Object.entries(SAMPLE).map(([title, clues]) => ({
    id: crypto.randomUUID(),
    title,
    clues: clues.map(([question, answer], row) => ({
      id: crypto.randomUUID(),
      value: (row + 1) * 200,
      question,
      answer,
    })),
  }))
