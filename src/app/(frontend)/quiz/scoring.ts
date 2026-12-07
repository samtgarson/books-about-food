import { quizRegions } from 'src/core/quiz-regions'
import { z } from 'zod'
import archetypes from './archetypes.json'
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
      slug: z.string().optional(),
      author: z.string(),
      year: z.number().nullable(),
      cover: z
        .string()
        .nullable()
        .transform((url) => (url?.startsWith('/quiz/covers/') ? null : url)),
      colour: z.string(),
      reasons: z.array(z.string())
    })
  )
})

export type QuizResult = z.infer<typeof resultSnapshot>

export const submission = z
  .object({
    region: quizRegion.optional(),
    picks: z.array(z.number().int().nonnegative()).length(questions.length)
  })
  .refine(({ picks }) =>
    picks.every((pick, i) => pick < questions[i].answers.length)
  )

export function scoreQuiz(picks: number[]) {
  const points = new Map(archetypes.map(({ code }) => [code, 0]))
  const lastMain = new Map<string, number>()
  const tags = new Map<string, number>()

  picks.forEach((pick, i) => {
    const answer = questions[i].answers[pick]
    points.set(answer.main, points.get(answer.main)! + 2)
    points.set(answer.support, points.get(answer.support)! + 1)
    lastMain.set(answer.main, i)
    for (const tag of answer.tags) tags.set(tag, (tags.get(tag) ?? 0) + 1)
  })

  const mix = archetypes
    .map((archetype) => ({ ...archetype, points: points.get(archetype.code)! }))
    .filter((entry) => entry.points > 0)
    .sort(
      (a, b) =>
        b.points - a.points ||
        (lastMain.get(b.code) ?? -1) - (lastMain.get(a.code) ?? -1)
    )

  return { mix, tags }
}
