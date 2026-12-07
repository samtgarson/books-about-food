import type { Metadata } from 'next'
import { QuizQuestions } from './quiz-questions'

export const metadata: Metadata = {
  title: 'What kind of cookbook are you?',
  description:
    'Find your kitchen personality and the bestselling cookbooks that share it.',
  alternates: { canonical: '/quiz' },
  openGraph: {
    title: 'What kind of cookbook are you?',
    description:
      'Find your kitchen personality and the bestselling cookbooks that share it.',
    url: '/quiz'
  }
}

export default function QuizPage() {
  return <QuizQuestions />
}
