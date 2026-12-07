'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { QuizRegion } from 'src/core/quiz-regions'
import { submitQuiz } from './actions'
import questions from './questions.json'
import { QuizLogo } from './quiz-logo'

export function QuizQuestions({
  regions
}: {
  regions: readonly { label: string; value: QuizRegion }[]
}) {
  const [region, setRegion] = useState<QuizRegion | null>()
  const [index, setIndex] = useState(0)
  const [picks, setPicks] = useState<number[]>([])
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const submitting = useRef(false)
  const question = questions[index]
  const last = index === questions.length - 1

  useEffect(() => {
    if (region === undefined) return
    title.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [index, region, busy])

  function answer(pick: number) {
    const answers = [...picks]
    answers[index] = pick
    setPicks(answers)
    if (!last) setIndex(index + 1)
  }

  async function finish() {
    if (submitting.current) return
    submitting.current = true
    setFailed(false)
    setBusy(true)

    try {
      const path = await submitQuiz({ picks, region: region ?? undefined })
      if (path) {
        window.location.assign(path)
        return
      }
    } catch {
      // Keep the answers so the reader can try again.
    }

    submitting.current = false
    setFailed(true)
    setBusy(false)
  }

  if (region === undefined)
    return (
      <section className="quiz-home pad">
        <QuizLogo size={96} />
        <h1>What kind of cookbook are you?</h1>
        <p>
          Tell us how you cook, eat and set the table. We’ll find your kitchen
          personality and match you with cookbooks from our catalogue.
        </p>
        <div className="cta">
          {regions.length ? (
            regions.map(({ label, value }) => (
              <button
                key={value}
                type="button"
                onClick={() => setRegion(value)}
              >
                Take the {label} quiz
              </button>
            ))
          ) : (
            <button type="button" onClick={() => setRegion(null)}>
              Take the quiz
            </button>
          )}
        </div>
      </section>
    )

  if (busy)
    return (
      <section className="quiz-home pad" aria-busy="true">
        <QuizLogo size={96} />
        <h1 ref={title} tabIndex={-1} role="status">
          Pulling your shelf together
        </h1>
      </section>
    )

  return (
    <>
      <header>
        <Link href="/">Books About Food</Link>
        <span aria-hidden="true">·</span> Cookbook quiz
      </header>
      <section className="quiz-question pad">
        <div className="qtop">
          <p className="label">
            Question {index + 1} of {questions.length}
          </p>
          <div className="bar" aria-hidden="true">
            {questions.map(({ question }, i) => (
              <i className={i <= index ? 'done' : ''} key={question} />
            ))}
          </div>
        </div>
        <h1 className="qtext" tabIndex={-1} ref={title}>
          {question.question}
        </h1>
        <div className="answers">
          {question.answers.map(({ text }, i) => (
            <button
              type="button"
              className={picks[index] === i ? 'ans picked' : 'ans'}
              key={text}
              onClick={() => answer(i)}
              aria-pressed={picks[index] === i}
            >
              <span className="n" aria-hidden="true">
                {i + 1}
              </span>
              <span>{text}</span>
            </button>
          ))}
        </div>
        {failed && (
          <p role="alert">We could not save your result. Try again.</p>
        )}
        {last && picks[index] !== undefined && (
          <button className="submit" type="button" onClick={finish}>
            Submit your answers <span aria-hidden="true">→</span>
          </button>
        )}
        <div className="qfoot">
          <button
            className="outline"
            type="button"
            onClick={() => {
              if (index) setIndex(index - 1)
              else {
                setRegion(undefined)
                setPicks([])
              }
            }}
          >
            {index || !regions.length ? 'Back' : 'Change region'}
          </button>
          {!last && picks[index] !== undefined && (
            <button
              className="next outline"
              type="button"
              onClick={() => setIndex(index + 1)}
            >
              Next
            </button>
          )}
        </div>
      </section>
    </>
  )
}
