import type { Metadata } from 'next'
import { quizRegions } from 'src/core/quiz-regions'
import { quizOrigin } from './origin'
import { QuizQuestions } from './quiz-questions'

const title = 'What kind of cookbook are you?'
const description =
  'Find your kitchen personality and the bestselling cookbooks that share it.'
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

export default function QuizPage() {
  return <QuizQuestions regions={quizRegions} />
}
