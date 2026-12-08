import Color from 'color'
import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { loadFonts } from 'src/utils/image-response-helpers'
import { quizOrigin } from './origin'
import type { QuizResult } from './scoring'

const size = { width: 1200, height: 630 }
const coverWidth = 228
const coverHeight = 304
const foreground = (colour: string) =>
  new Color(colour).luminosity() > 0.2 ? '#1D1D1B' : '#fff'

async function coverFile(source: string) {
  if (!/^\/quiz\/covers\/[a-z0-9-]+\.webp$/.test(source)) return null
  return readFile(join(process.cwd(), 'public', source))
}

async function coverRemote(source: string) {
  const origin = quizOrigin()
  const url = new URL(source, origin)
  const allowedOrigins = [origin.origin, 'https://covers.openlibrary.org']
  if (process.env.S3_DOMAIN)
    allowedOrigins.push(new URL(process.env.S3_DOMAIN).origin)
  if (!allowedOrigins.includes(url.origin)) return null

  const response = await fetch(url, {
    signal: AbortSignal.timeout(4000),
    redirect: 'error'
  })
  if (!response.ok) return null
  return Buffer.from(await response.arrayBuffer())
}

async function coverImage(source: string | null) {
  if (!source) return null
  try {
    const image = (await coverFile(source)) ?? (await coverRemote(source))
    if (!image) return null
    const file = await sharp(image)
      .resize(coverWidth, coverHeight)
      .flatten({ background: '#F0EEEB' })
      .jpeg({ quality: 84 })
      .toBuffer()
    return `data:image/jpeg;base64,${file.toString('base64')}`
  } catch {
    return null
  }
}

async function homePreview() {
  const badge = await readFile(join(process.cwd(), 'public/quiz/baf-badge.png'))
  const swatches = [
    '#B5562F',
    '#E8B83A',
    '#2F7FA8',
    '#4F7A3A',
    '#9E2B25',
    '#6B3A5B'
  ]
  return (
    <div
      style={{
        ...size,
        display: 'flex',
        alignItems: 'center',
        background: '#000',
        padding: '0 80px',
        gap: 64,
        fontFamily: 'Graphik'
      }}
    >
      <img
        src={`data:image/png;base64,${badge.toString('base64')}`}
        width={340}
        height={340}
        style={{ borderRadius: 999 }}
        alt=""
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          color: '#fff',
          flex: 1
        }}
      >
        <div
          style={{
            fontSize: 24,
            letterSpacing: 5,
            fontWeight: 700,
            opacity: 0.6
          }}
        >
          BOOKS ABOUT FOOD
        </div>
        <div style={{ fontSize: 66, lineHeight: 1.05, marginTop: 18 }}>
          What kind of cookbook are you?
        </div>
        <div style={{ fontSize: 28, opacity: 0.7, marginTop: 24 }}>
          Find your kitchen personality and the bestselling cookbooks that
          share it.
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 34 }}>
          {swatches.map((colour) => (
            <div
              key={colour}
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                background: colour
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function ArchetypePill({
  name,
  background,
  color
}: {
  name: string
  background: string
  color: string
}) {
  return (
    <div
      style={{
        display: 'flex',
        flexShrink: 0,
        whiteSpace: 'nowrap',
        background,
        color,
        fontSize: 22,
        padding: '8px 16px',
        borderRadius: 999
      }}
    >
      {name.replace(/^The /, '')}
    </div>
  )
}

async function resultPreview(result: QuizResult) {
  const [main, second] = result.mix
  const background = main.col
  const ink = foreground(background)
  const headline = result.headline.replace(/^(You’re|You're)/, 'I’m')
  const fontSize =
    headline.length <= 55
      ? 54
      : headline.length <= 80
        ? 46
        : headline.length <= 105
          ? 40
          : 34
  const books = result.shelf.slice(0, 2)
  const images = await Promise.all(books.map(({ cover }) => coverImage(cover)))
  const host = quizOrigin().host.replace(/^www\./, '')

  return (
    <div
      style={{
        ...size,
        display: 'flex',
        background,
        color: ink,
        fontFamily: 'Graphik',
        padding: 64
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: books.length ? 620 : 860
        }}
      >
        <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 3 }}>
          MY COOKBOOK PERSONALITY
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            justifyContent: 'center'
          }}
        >
          <div style={{ fontSize, lineHeight: 1.08 }}>{headline}</div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 10,
              marginTop: 28
            }}
          >
            <ArchetypePill
              name={main.name}
              background={ink}
              color={background}
            />
            <div style={{ display: 'flex', flexShrink: 0, fontSize: 20 }}>
              with a sprinkle of
            </div>
            <ArchetypePill
              name={second.name}
              background={second.col}
              color={foreground(second.col)}
            />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 20 }}>
          <div style={{ opacity: 0.75 }}>What kind of cookbook are you?</div>
          <div style={{ fontWeight: 700, marginTop: 4 }}>
            {`${host}/quiz / @booksabout.food`}
          </div>
        </div>
      </div>
      {books.length > 0 && (
        <div style={{ display: 'flex', position: 'relative', flex: 1 }}>
          {books
            .map((book, index) => (
              <div
                key={index}
                style={{
                  position: 'absolute',
                  left: index ? 186 : 36,
                  top: index ? 80 : 105,
                  width: coverWidth,
                  height: coverHeight,
                  display: 'flex',
                  background: book.colour,
                  overflow: 'hidden',
                  transform: index ? 'rotate(6deg)' : 'rotate(-5deg)',
                  boxShadow:
                    '0 24px 50px rgba(0,0,0,0.28), 0 6px 14px rgba(0,0,0,0.18)'
                }}
              >
                {images[index] ? (
                  <img
                    src={images[index]}
                    width={coverWidth}
                    height={coverHeight}
                    alt=""
                  />
                ) : (
                  <div
                    style={{
                      display: 'flex',
                      padding: 20,
                      fontSize: 24,
                      color: foreground(book.colour)
                    }}
                  >
                    {book.title}
                  </div>
                )}
              </div>
            ))
            .reverse()}
        </div>
      )}
    </div>
  )
}

export async function quizPreviewImage(result?: QuizResult) {
  const [image, fonts] = await Promise.all([
    result ? resultPreview(result) : homePreview(),
    loadFonts()
  ])
  return new ImageResponse(image, {
    ...size,
    fonts,
    headers: { 'Cache-Control': 'public, max-age=86400' }
  })
}
