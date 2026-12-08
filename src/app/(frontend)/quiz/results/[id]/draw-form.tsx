'use client'

import { useActionState } from 'react'
import { enterDraw } from '../../actions'

const messages = {
  invalid: 'Check your email address, country, and age confirmation.',
  unavailable: 'This result can no longer be used to enter the draw.',
  error: 'We could not save your entry. Try again.'
}

export function DrawForm({ id, entered }: { id: string; entered: boolean }) {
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
      <h2 id="quiz-draw-title">Join our newsletter</h2>
      <a
        className="draw-newsletter"
        href="https://booksaboutfood.substack.com/subscribe"
        target="_blank"
        rel="noreferrer"
      >
        Subscribe on Substack
      </a>
      {status === 'entered' ? (
        <p className="draw-intro" role="status">
          You’re in the draw. Good luck!
        </p>
      ) : (
        <>
          <p className="draw-intro">
            Enter for a chance to win a gift card worth £30, US$30, or A$30,
            based on where you live. You can enter without subscribing.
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
                <option value="UK">United Kingdom</option>
                <option value="US">United States</option>
                <option value="AU">Australia</option>
              </select>
            </label>
            <label className="draw-age">
              <input type="checkbox" name="adult" required />
              <span>I am 18 or older.</span>
            </label>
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
