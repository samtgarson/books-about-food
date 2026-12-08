'use client'

import { useRouter } from 'next/navigation'
import {
  type CSSProperties,
  type RefObject,
  useEffect,
  useRef,
  useState
} from 'react'
import type { QuizRegion } from 'src/core/quiz-regions'
import { submitQuiz } from './actions'
import questions from './questions.json'
import { QuizOrbRoam } from './quiz-orb'

const loadingTime = 6000
const messageFade = 220

function loadingMessages(region: QuizRegion | null | undefined) {
  const shelf =
    region === 'AU'
      ? 'Australian bestsellers'
      : region
        ? `${region} bestsellers`
        : 'cookbooks from our catalogue'
  return [
    'Weighing up your answers',
    'Crunching the numbers',
    `Matching you with ${shelf}`,
    'Pulling your shelf together'
  ]
}

function QuizLoading({
  region,
  title
}: {
  region: QuizRegion | null | undefined
  title: RefObject<HTMLHeadingElement | null>
}) {
  const [messages] = useState(() => loadingMessages(region))
  const [step, setStep] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const per = loadingTime / messages.length
    const timers = messages.slice(1).flatMap((_, i) => [
      setTimeout(() => setLeaving(true), per * (i + 1) - messageFade),
      setTimeout(() => {
        setStep(i + 1)
        setLeaving(false)
      }, per * (i + 1))
    ])
    return () => timers.forEach(clearTimeout)
  }, [messages])

  return (
    <section className="quiz-home pad" aria-busy="true">
      <QuizOrbRoam />
      <div className="quiz-home-content quiz-loading quiz-stagger">
        <p className="label">Hold tight</p>
        <h1 ref={title} tabIndex={-1} role="status">
          <span
            key={step}
            className={
              leaving ? 'quiz-loading-message out' : 'quiz-loading-message'
            }
          >
            {messages[step]}
          </span>
        </h1>
        <div
          className="quiz-loading-bar"
          aria-hidden="true"
          style={{ '--quiz-loading-time': `${loadingTime}ms` } as CSSProperties}
        />
      </div>
    </section>
  )
}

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
  const router = useRouter()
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
      const [path] = await Promise.all([
        submitQuiz({ picks, region: region ?? undefined }),
        new Promise((resolve) => setTimeout(resolve, loadingTime))
      ])
      if (path) {
        router.push(path)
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
        <QuizOrbRoam />
        <div className="quiz-home-content quiz-stagger">
          <h1>What kind of cookbook are you?</h1>
          <p>
            Tell us how you cook, eat and set the table. We’ll find your kitchen
            personality and match you with cookbooks from our catalogue.
          </p>
          <div className="cta quiz-stagger">
            {regions.length ? (
              regions.map(({ value }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRegion(value)}
                >
                  Take the {value === 'AU' ? 'Australian' : value} quiz
                </button>
              ))
            ) : (
              <button type="button" onClick={() => setRegion(null)}>
                Take the quiz
              </button>
            )}
          </div>
        </div>
      </section>
    )

  if (busy) return <QuizLoading region={region} title={title} />

  return (
    <>
      <header>
        <a href="https://booksabout.food" target="_blank" rel="noopener">
          <span>Books About Food</span>
          <span aria-hidden="true">·</span> Cookbook quiz
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </header>
      <section className="quiz-question pad quiz-stagger">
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
        <div className="quiz-question-body quiz-stagger" key={index}>
          <h1 className="qtext" tabIndex={-1} ref={title}>
            {question.question}
          </h1>
          <div className="answers quiz-stagger">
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
          <div className="qfoot quiz-stagger">
            <button
              className="question-nav"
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
                className="next question-nav"
                type="button"
                onClick={() => setIndex(index + 1)}
              >
                Next
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
