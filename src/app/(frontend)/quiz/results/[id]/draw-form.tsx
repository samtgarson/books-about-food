'use client'

import { useActionState } from 'react'
import { type QuizRegion, quizRegions } from 'src/core/quiz-regions'
import { enterDraw } from '../../actions'

const messages = {
  invalid: 'Check your email address and try again.',
  unavailable: 'This result can no longer be used to enter the draw.',
  error: 'We could not save your entry. Try again.'
}

function prizeText(region: QuizRegion | undefined) {
  const prize = quizRegions.find(({ value }) => value === region)?.prize
  return prize
    ? `a ${prize} gift card`
    : 'a gift card worth £30, US$30, or A$30, based on where you live'
}

export function DrawForm({
  id,
  region,
  entered
}: {
  id: string
  region?: QuizRegion
  entered: boolean
}) {
  const [status, submit, pending] = useActionState(
    enterDraw.bind(null, id),
    entered ? 'entered' : 'idle'
  )

  return (
    <section
      className="quiz-draw pad"
      data-quiz-reveal
      aria-labelledby="quiz-draw-title"
    >
      <h2 id="quiz-draw-title">Sign up for a chance to win</h2>
      {status === 'entered' ? (
        <p className="draw-intro" role="status">
          You’re in the draw. Good luck!
        </p>
      ) : (
        <>
          <p className="draw-intro">
            Sign up for a chance to win {prizeText(region)}.
          </p>
          <form action={submit}>
            <label>
              Email address
              <input
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
                required
              />
            </label>
            {!region && (
              <label>
                Country of residence
                <select
                  name="country"
                  autoComplete="country-name"
                  defaultValue=""
                  required
                >
                  <option value="" disabled>
                    Select your country
                  </option>
                  {quizRegions.map(({ label, value }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <p className="draw-terms">
              One entry per email. The draw closes at 11:59 pm UK time on 7
              January 2027. We will pick one winner at random and contact them
              by email.
            </p>
            {status !== 'idle' && <p role="alert">{messages[status]}</p>}
            <button type="submit" disabled={pending}>
              {pending ? 'Saving entry…' : 'Submit'}
            </button>
          </form>
        </>
      )}
    </section>
  )
}
