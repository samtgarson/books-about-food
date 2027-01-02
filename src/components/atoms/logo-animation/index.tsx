import cn from 'classnames'
import { books, hand, words } from './artwork'
import styles from './logo-animation.module.css'

/**
 * The circle logo building itself: the hand swings in, the books drop onto it
 * one by one and the name spins into place. That lasts 3.8 seconds, then the
 * books repeat with LOADING in place of the name for as long as it is shown.
 * Plain SVG and CSS, so it starts as soon as it mounts. With reduced motion it
 * is the finished logo, standing still.
 */
export function LogoAnimation({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1000 1000"
      aria-hidden
      className={cn(styles.logo, className)}
    >
      <rect width="1000" height="1000" fill="#ecd16f" />
      <g transform="translate(30 30) scale(0.94)">
        <g className={styles.lettering} fill="#1d1d1b" fillRule="evenodd">
          <path d={words.books} className={cn(styles.name, styles.books)} />
          <path d={words.about} className={cn(styles.name, styles.about)} />
          <path d={words.food} className={cn(styles.name, styles.food)} />
        </g>
        <path
          d={words.loading}
          className={styles.loading}
          fill="#1d1d1b"
          fillRule="evenodd"
        />
        <g className={styles.stack}>
          {books
            .map((book, index) => (
              <Part
                key={index}
                {...book}
                className={cn(styles.book, styles[`book${index + 1}`])}
              />
            ))
            .reverse()}
          <Part {...hand} className={styles.hand} />
        </g>
      </g>
    </svg>
  )
}

function Part({
  ink,
  paper,
  className
}: {
  ink: string
  paper: string
  className: string
}) {
  return (
    <g className={className} fillRule="evenodd">
      <path d={paper} fill="#fff" />
      <path d={ink} fill="#1d1d1b" />
    </g>
  )
}
