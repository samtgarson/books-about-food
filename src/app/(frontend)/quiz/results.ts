import { cache } from 'react'
import { getPayloadClient } from 'src/core/services/utils/payload'
import { z } from 'zod'
import { resultSnapshot } from './scoring'

export const quizResultPath = (id: string) => `/quiz/results/${id}`

export const getQuizResult = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null

  const payload = await getPayloadClient()
  const result = await payload.findByID({
    collection: 'quiz-results',
    id,
    depth: 0,
    select: { snapshot: true },
    disableErrors: true,
    overrideAccess: true
  })

  return result ? resultSnapshot.parse(result.snapshot) : null
})
