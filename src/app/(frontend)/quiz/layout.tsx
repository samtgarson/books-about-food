import type { ReactNode } from 'react'
import { QuizOrbProvider } from './quiz-orb'
import './quiz.css'

export default function QuizLayout({ children }: { children: ReactNode }) {
  return (
    <main className="cookbook-quiz">
      <QuizOrbProvider>{children}</QuizOrbProvider>
    </main>
  )
}
