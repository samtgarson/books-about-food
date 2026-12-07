import type { Metadata } from 'next'
import { getPayloadClient } from 'src/core/services/utils/payload'
import { getAvailableQuizRegions } from './catalogue'
import { QuizQuestions } from './quiz-questions'

export const metadata: Metadata = {
  title: 'What kind of cookbook are you?',
  description:
    'Find your kitchen personality and match with cookbooks from the Books About Food catalogue.',
  alternates: { canonical: '/quiz' },
  openGraph: {
    title: 'What kind of cookbook are you?',
    description:
      'Find your kitchen personality and match with cookbooks from the Books About Food catalogue.',
    url: '/quiz'
  }
}

export const dynamic = 'force-dynamic'

export default async function QuizPage() {
  const payload = await getPayloadClient()
  const regions = await getAvailableQuizRegions(payload)
  return <QuizQuestions regions={regions} />
}
