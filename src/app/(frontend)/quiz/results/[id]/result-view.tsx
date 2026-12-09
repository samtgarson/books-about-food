'use client'

import Image from 'next/image'
import Link from 'next/link'
import {
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState
} from 'react'
import { QuizLogo } from '../../quiz-logo'
import { useQuizOrbDock } from '../../quiz-orb'
import type { QuizResult } from '../../scoring'
import { QuizShare } from './share'

const short = (name: string) => name.replace(/^The /, '')

function slideToMix(event: MouseEvent<HTMLAnchorElement>) {
  const mix = document.getElementById('pmix')
  if (!mix) return
  event.preventDefault()
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  mix.scrollIntoView({
    behavior: motion.matches ? 'auto' : 'smooth',
    block: 'start'
  })
  mix.focus({ preventScroll: true })
  history.replaceState(history.state, '', '#pmix')
}

type ShelfBook = QuizResult['shelf'][number]

const amazonTag = 'booksaboutfood-21'

function amazonSearch(book: ShelfBook) {
  const title = book.title.replace(/ \(.*\)$/, '')
  const author = book.author.split(/,|&|\/| with /)[0].trim()
  const query = encodeURIComponent(`${title} ${author}`)
  return `https://www.amazon.co.uk/s?k=${query}&i=stripbooks&tag=${amazonTag}`
}

function BookLink({
  book,
  children
}: {
  book: ShelfBook
  children: ReactNode
}) {
  if (book.slug) return <Link href={`/cookbooks/${book.slug}`}>{children}</Link>
  return (
    <a href={amazonSearch(book)} target="_blank" rel="sponsored noopener">
      {children}
    </a>
  )
}

function shelfSource({ region, shelf }: QuizResult) {
  if (shelf[0]?.slug) return 'Picked from the Books About Food catalogue.'
  const list =
    region === 'AU'
      ? 'Australian bestsellers and classics'
      : region
        ? `${region} bestsellers from the last 20 years`
        : 'bestsellers from the last 20 years'
  return `Picked from a mixed list of ${list} that relate to your answers.`
}

function Cover({ book }: { book: ShelfBook }) {
  return (
    <span
      className="thumb"
      style={{ background: book.colour }}
      aria-hidden="true"
    >
      {book.cover && <Image src={book.cover} alt="" fill unoptimized />}
    </span>
  )
}

export function ResultView({
  result,
  draw
}: {
  result: QuizResult
  draw: ReactNode
}) {
  const [main, second] = result.mix
  const [selected, setSelected] = useState(main)
  const resultRef = useRef<HTMLDivElement>(null)
  const logoRef = useRef<HTMLSpanElement>(null)
  useQuizOrbDock(logoRef)
  useEffect(() => {
    const groups =
      resultRef.current?.querySelectorAll<HTMLElement>('[data-quiz-reveal]')
    if (!groups || !window.IntersectionObserver) return

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const group = entry.target as HTMLElement
        group.dataset.quizReveal = 'visible'
        observer.unobserve(group)
      }
    })

    for (const group of groups) {
      group.dataset.quizReveal = 'waiting'
      observer.observe(group)
    }
    return () => observer.disconnect()
  }, [])
  const total = result.mix.reduce((sum, entry) => sum + entry.points, 0)
  const percent = (points: number) => Math.round((points / total) * 100)

  return (
    <div ref={resultRef}>
      <section className="hero solo pad">
        <div className="quiz-stagger">
          <QuizLogo size={56} className="mini" ref={logoRef} />
          <p className="label">Cookbook personality</p>
          <h1 id="rname">{result.headline}</h1>
          <p className="sub">{main.line}</p>
          <p className="label alabel">Cookbook archetype</p>
          <p className="asent">
            Mostly the{' '}
            <a
              href="#pmix"
              style={{ textDecorationColor: main.col }}
              onClick={(event) => {
                setSelected(main)
                slideToMix(event)
              }}
            >
              {short(main.name)}
            </a>
            , with a sprinkle of the{' '}
            <a
              href="#pmix"
              style={{ textDecorationColor: second.col }}
              onClick={(event) => {
                setSelected(second)
                slideToMix(event)
              }}
            >
              {short(second.name)}
            </a>
            .
          </p>
          <a className="amore" href="#pmix" onClick={slideToMix}>
            Read more about the archetypes
          </a>
          <QuizShare result={result} />
        </div>
        <div className="herocovers quiz-stagger">
          {result.shelf.slice(0, 2).map((book) => (
            <Cover key={book.slug ?? book.title} book={book} />
          ))}
        </div>
      </section>
      <div className="panels">
        {result.shelf.length > 0 && (
          <section className="panel pad" data-quiz-reveal>
            <h2>If you were a shelf</h2>
            <p className="who">{shelfSource(result)}</p>
            <ol className="list" data-quiz-reveal>
              {result.shelf.map((book, i) => (
                <li key={book.slug ?? `${book.title}-${i}`}>
                  <BookLink book={book}>
                    <span className="rk">{i + 1}</span>
                    <Cover book={book} />
                    <span className="meta">
                      <strong>
                        {book.title}{' '}
                        <span className="arr" aria-hidden="true">
                          ↗
                        </span>
                      </strong>
                      <span>
                        {[book.author, book.year].filter(Boolean).join(', ')}
                      </span>
                      {book.reasons.length > 0 && (
                        <span>{book.reasons.join(' · ')}</span>
                      )}
                      {i < 2 && (
                        <span className="star">
                          Part of your main personality
                        </span>
                      )}
                    </span>
                  </BookLink>
                </li>
              ))}
            </ol>
          </section>
        )}
        <section className="panel pad" id="pmix" tabIndex={-1} data-quiz-reveal>
          <h2>Archetype mix</h2>
          <p className="who">
            How the answers split across archetypes. Select a colour to read
            about it.
          </p>
          <div className="mixbar">
            {result.mix.map((entry) => (
              <button
                type="button"
                key={entry.code}
                className={entry.code === selected.code ? 'on' : ''}
                style={{ background: entry.col, flexGrow: entry.points }}
                aria-pressed={entry.code === selected.code}
                aria-label={`${short(entry.name)}, ${percent(entry.points)}%`}
                onClick={() => setSelected(entry)}
              />
            ))}
          </div>
          <div className="mixdesc" aria-live="polite">
            <p className="mh">
              <span className="sw" style={{ background: selected.col }} />
              <strong>{short(selected.name)}</strong>
              <span className="pc">{percent(selected.points)}%</span>
            </p>
            <p className="l">{selected.line}</p>
            <p>{selected.who}</p>
            {selected.code === second.code && (
              <p className="d">
                Why the sprinkle: {selected.dash.replace(/^…?because /, '')}.
              </p>
            )}
          </div>
        </section>
      </div>
      {draw}
      <div className="strip" data-quiz-reveal>
        <Link href="/quiz">
          Take the quiz again <span aria-hidden="true">↺</span>
        </Link>
        <Link href="/">
          Visit Books About Food <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </div>
  )
}
