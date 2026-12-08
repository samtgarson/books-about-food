'use server'

import { and, eq, isNull } from '@payloadcms/db-postgres/drizzle'
import { getPayloadClient } from 'src/core/services/utils/payload'
import { quiz_results } from 'src/payload/schema'
import { z } from 'zod'
import { findQuizBooks } from './catalogue'
import {
  drawIsOpen,
  getDrawStatus,
  ownsDrawResult,
  rememberDrawResult
} from './draw'
import { getQuizResult, quizResultPath } from './results'
import { quizRegion, scoreQuiz, submission } from './scoring'

export async function submitQuiz(input: unknown) {
  const validated = submission.safeParse(input)
  if (!validated.success) return null

  const payload = await getPayloadClient()
  const { picks, region } = validated.data
  const { mix, tags } = scoreQuiz(picks)
  const shelf = await findQuizBooks(payload, tags, mix[0].col, region)
  const [first, second] = shelf
  const headline =
    first && second
      ? `You're mostly ${first.title}, with a pinch of ${second.title}`
      : `You're ${mix[0].name.toLowerCase()}`
  const result = await payload.create({
    collection: 'quiz-results',
    data: {
      snapshot: {
        ...(region && { region }),
        headline: /[!?.]$/.test(headline) ? headline : headline + '.',
        mix,
        shelf
      }
    },
    overrideAccess: true
  })

  await rememberDrawResult(result.id)
  return quizResultPath(result.id)
}

const drawEntry = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  country: quizRegion
})

type DrawState = 'idle' | 'entered' | 'invalid' | 'unavailable' | 'error'

export async function enterDraw(
  id: string,
  _previous: DrawState,
  form: FormData
): Promise<DrawState> {
  if (
    !drawIsOpen() ||
    !z.uuid().safeParse(id).success ||
    !(await ownsDrawResult(id))
  ) {
    return 'unavailable'
  }

  const result = await getQuizResult(id)
  const entry = drawEntry.safeParse({
    email: form.get('email'),
    country: result?.region ?? form.get('country')
  })
  if (!entry.success) return 'invalid'

  const payload = await getPayloadClient()
  const now = new Date().toISOString()

  try {
    const [saved] = await payload.db.drizzle
      .update(quiz_results)
      .set({
        drawEmail: entry.data.email,
        drawCountry: entry.data.country,
        drawEnteredAt: now,
        updatedAt: now
      })
      .where(and(eq(quiz_results.id, id), isNull(quiz_results.drawEnteredAt)))
      .returning({ id: quiz_results.id })
    if (saved || (await getDrawStatus(id)) === 'entered') return 'entered'
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined
    if (
      cause &&
      typeof cause === 'object' &&
      'code' in cause &&
      cause.code === '23505'
    ) {
      return 'entered'
    }
    payload.logger.error('Could not save a quiz draw entry')
    return 'error'
  }

  return 'unavailable'
}
