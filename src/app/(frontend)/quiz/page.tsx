import type { Metadata } from 'next'
import { getPayloadClient } from 'src/core/services/utils/payload'
import { getAvailableQuizRegions } from './catalogue'
import { quizOrigin } from './origin'
import { QuizQuestions } from './quiz-questions'

const title = 'What kind of cookbook are you?'
const description =
  'Find your kitchen personality and match with cookbooks from the Books About Food catalogue.'
const image = '/quiz/opengraph-image.png'

export const metadata: Metadata = {
  metadataBase: quizOrigin(),
  title,
  description,
  alternates: { canonical: '/quiz' },
  openGraph: {
    title,
    description,
    url: '/quiz',
    images: [{ url: image, width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image', title, description, images: [image] }
}

export const dynamic = 'force-dynamic'

export default async function QuizPage() {
  const payload = await getPayloadClient()
  const regions = await getAvailableQuizRegions(payload)
  return <QuizQuestions regions={regions} />
}
