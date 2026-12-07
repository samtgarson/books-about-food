'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type ReactNode, useState } from 'react'
import { QuizLogo } from '../../quiz-logo'
import type { QuizResult } from '../../scoring'
import { QuizShare } from './share'

const regionName = {
  UK: 'UK bestsellers from the last 20 years',
  US: 'US bestsellers from the last 20 years',
  AU: 'Australian bestsellers and classics'
}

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
            <Cover key={book.title} book={book} />
          ))}
        </div>
      </section>
      <div className="panels">
        <section className="panel pad">
          <h2>If you were a shelf</h2>
          <p className="who">
            Picked from a mixed list of {regionName[result.region]} that relate
            to your answers.
          </p>
          <ol className="list">
            {result.shelf.map((book, i) => {
              const query = encodeURIComponent(
                `${book.title.replace(/ \(.*\)$/, '')} ${book.author.split(/,|&|\/| with /)[0].trim()}`
              )
              return (
                <li key={`${book.title}-${i}`}>
                  <a
                    href={`https://www.amazon.co.uk/s?k=${query}&i=stripbooks&tag=booksaboutfood-21`}
                    target="_blank"
                    rel="sponsored noreferrer"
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
                        {book.author}, {book.year}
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
                  </a>
                </li>
              )
            })}
          </ol>
        </section>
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
