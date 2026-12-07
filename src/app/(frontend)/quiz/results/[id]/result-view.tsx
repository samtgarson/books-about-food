'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type ReactNode, useState } from 'react'
import { quizRegions } from 'src/core/quiz-regions'
import { QuizLogo } from '../../quiz-logo'
import type { QuizResult } from '../../scoring'
import { QuizShare } from './share'

const short = (name: string) => name.replace(/^The /, '')

function Cover({ book }: { book: QuizResult['shelf'][number] }) {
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
  const regionLabel = quizRegions.find(
    ({ value }) => value === result.region
  )?.label
  const [selected, setSelected] = useState(main)
  const total = result.mix.reduce((sum, entry) => sum + entry.points, 0)
  const percent = (points: number) => Math.round((points / total) * 100)

  return (
    <>
      <section className="hero solo pad">
        <div>
          <QuizLogo size={56} className="mini" />
          <p className="label">Cookbook personality</p>
          <h1 id="rname">{result.headline}</h1>
          <p className="sub">{main.line}</p>
          <p className="label alabel">Cookbook archetype</p>
          <p className="asent">
            Mostly the {short(main.name)}, with a sprinkle of the{' '}
            {short(second.name)}.
          </p>
          <a className="amore" href="#pmix">
            Read more about the archetypes
          </a>
          <QuizShare result={result} />
        </div>
        <div className="herocovers">
          {result.shelf.slice(0, 2).map((book) => (
            <Cover key={book.slug ?? book.title} book={book} />
          ))}
        </div>
      </section>
      <div className="panels">
        {result.shelf.length > 0 && (
          <section className="panel pad">
            <h2>If you were a shelf</h2>
            {result.shelf[0].slug && (
              <p className="who">
                {regionLabel
                  ? `Picked from the ${regionLabel} list in the Books About Food catalogue.`
                  : 'Picked from the Books About Food catalogue.'}
              </p>
            )}
            <ol className="list">
              {result.shelf.map((book, i) => (
                <li key={book.slug ?? `${book.title}-${i}`}>
                  <Link
                    href={
                      book.slug
                        ? `/cookbooks/${book.slug}`
                        : `/cookbooks?search=${encodeURIComponent(book.title)}`
                    }
                  >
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
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}
        <section className="panel pad" id="pmix">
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
      <div className="strip">
        <Link href="/quiz">
          Take the quiz <span aria-hidden="true">↺</span>
        </Link>
        <Link href="/">
          Books About Food <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </>
  )
}
