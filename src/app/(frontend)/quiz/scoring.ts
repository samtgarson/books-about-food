import { quizRegions } from 'src/core/quiz-regions'
import { z } from 'zod'
import archetypes from './archetypes.json'
import { type Book, bookTags, books, headline } from './books'
import questions from './questions.json'

export const quizRegion = z.enum(quizRegions.map(({ value }) => value))

const personality = z.object({
  code: z.string(),
  name: z.string(),
  line: z.string(),
  who: z.string(),
  dash: z.string(),
  col: z.string(),
  points: z.number()
})

export const resultSnapshot = z.object({
  region: quizRegion.optional(),
  headline: z.string(),
  mix: z.array(personality).min(2),
  shelf: z.array(
    z.object({
      title: z.string(),
      // Only on results saved while the quiz used catalogue books.
      slug: z.string().optional(),
      author: z.string(),
      year: z.number().nullable(),
      cover: z.string().nullable(),
      colour: z.string(),
      reasons: z.array(z.string())
    })
  )
})

export type QuizResult = z.infer<typeof resultSnapshot>

export const submission = z
  .object({
    region: quizRegion,
    picks: z.array(z.number().int().nonnegative()).length(questions.length)
  })
  .refine(({ picks }) =>
    picks.every((pick, i) => pick < questions[i].answers.length)
  )

type Submission = z.infer<typeof submission>
type Preferences = Map<string, number>

function tally(picks: number[]) {
  const points = new Map(archetypes.map(({ code }) => [code, 0]))
  const lastMain = new Map<string, number>()
  const tags: Preferences = new Map()

  picks.forEach((pick, i) => {
    const answer = questions[i].answers[pick]
    points.set(answer.main, points.get(answer.main)! + 2)
    points.set(answer.support, points.get(answer.support)! + 1)
    lastMain.set(answer.main, i)
    for (const tag of answer.tags) tags.set(tag, (tags.get(tag) ?? 0) + 1)
  })

  const order = archetypes
    .map((archetype, index) => ({
      ...archetype,
      index,
      points: points.get(archetype.code)!
    }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        (lastMain.get(b.code) ?? -1) - (lastMain.get(a.code) ?? -1)
    )

  return { order, tags }
}

function rankBooks(
  region: Submission['region'],
  tags: Preferences,
  main: string,
  second: string
) {
  // Skipped pudding? Then no baking or dessert books at all.
  const skipSweet = tags.has('No pudding')
  return books
    .filter(
      (book) =>
        book.region === region &&
        (!skipSweet || (book.mood !== 'Sweet' && book.diet !== 'Baking'))
    )
    .sort((a, b) => a.rank - b.rank)
    .map((book) => ({
      book,
      points:
        (book.main === main ? 6 : book.support === main ? 3 : 0) +
        (book.main === second ? 3 : book.support === second ? 1 : 0) +
        bookTags(book).reduce((sum, tag) => sum + (tags.get(tag) ?? 0), 0) +
        [0, 1.5, 0.75, 0][book.tier]
    }))
    .sort((a, b) => b.points - a.points)
    .map(({ book }) => book)
}

// Two books lead the result: the best match for the main archetype, and the
// best for the second one. The shelf follows with the rest of both.
function pickShelf(ranked: Book[], main: string, second: string) {
  const lead: Book[] = []
  for (const matches of [
    (book: Book) => book.main === main,
    (book: Book) => book.main === main || book.support === main,
    (book: Book) => book.main === second
  ]) {
    lead.push(
      ranked.find((book) => matches(book) && !lead.includes(book)) ??
        ranked.find((book) => !lead.includes(book))!
    )
  }

  const headlineBooks = [lead[0], lead[2]]
  const shelf = [
    ...headlineBooks,
    ...ranked.filter(
      (book) =>
        (book.main === main || book.main === second) &&
        !headlineBooks.includes(book)
    )
  ].slice(0, 10)

  return { headlineBooks, shelf }
}

function shelfEntry(book: Book, tags: Preferences) {
  return {
    title: book.title,
    author: book.author,
    year: book.year,
    cover: `/quiz/${book.cover}`,
    colour: archetypes.find(({ code }) => code === book.main)!.col,
    reasons: bookTags(book)
      .filter((tag) => tags.has(tag))
      .slice(0, 3)
  }
}

export function scoreQuiz({ region, picks }: Submission): QuizResult {
  const { order, tags } = tally(picks)
  const [main, second] = order
  const ranked = rankBooks(region, tags, main.code, second.code)
  const { headlineBooks, shelf } = pickShelf(ranked, main.code, second.code)

  return {
    region,
    headline: headline(
      headlineBooks[0],
      headlineBooks[1],
      main.index,
      second.index
    ),
    mix: order
      .filter((entry) => entry.points > 0)
      .map(({ index: _index, ...entry }) => entry),
    shelf: shelf.map((book) => shelfEntry(book, tags))
  }
}
