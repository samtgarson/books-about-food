import type { Metadata } from 'next'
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

export default function QuizPage() {
  return <QuizQuestions />
}
