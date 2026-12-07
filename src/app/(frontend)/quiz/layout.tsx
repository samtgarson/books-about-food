import type { ReactNode } from 'react'
import './quiz.css'

export default function QuizLayout({ children }: { children: ReactNode }) {
  return <main className="cookbook-quiz">{children}</main>
}
