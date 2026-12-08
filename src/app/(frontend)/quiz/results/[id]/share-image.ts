import Color from 'color'
import type { QuizResult } from '../../scoring'

export const shareOptions = [
  { format: 'Story', design: 'Personality' },
  { format: 'Story', design: 'Shelf' },
  { format: 'Post', design: 'Personality' },
  { format: 'Post', design: 'Shelf' }
] as const

type Context = CanvasRenderingContext2D
type Book = QuizResult['shelf'][number]
const width = 1080
const margin = 86
const ink = '#1D1D1B'

function loadImage(src: string | null) {
  if (!src) return Promise.resolve(null)

  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image()
    const timeout = setTimeout(() => resolve(null), 5000)
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      clearTimeout(timeout)
      resolve(image)
    }
    image.onerror = () => {
      clearTimeout(timeout)
      resolve(null)
    }
    image.src = src
  })
}

const readableInk = (background: string) =>
  new Color(background).luminosity() > 0.2 ? ink : '#fff'

function wrap(ctx: Context, text: string, maxWidth: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

function headline(
  ctx: Context,
  text: string,
  font: string,
  size: number,
  maxHeight: number
) {
  ctx.font = `${size}px ${font}`
  let lines = wrap(ctx, text, width - 2 * margin)
  while (size > 42 && lines.length * size * 1.12 > maxHeight) {
    size -= 2
    ctx.font = `${size}px ${font}`
    lines = wrap(ctx, text, width - 2 * margin)
  }
  return { lines, size }
}

function drawLines(
  ctx: Context,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number
) {
  for (const line of lines) {
    ctx.fillText(line, x, y)
    y += lineHeight
  }
  return y
}

function pill(
  ctx: Context,
  text: string,
  x: number,
  y: number,
  font: string,
  bg: string,
  fg: string
) {
  ctx.font = `36px ${font}`
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect(x, y, ctx.measureText(text).width + 44, 64, 32)
  ctx.fill()
  ctx.fillStyle = fg
  ctx.fillText(text, x + 22, y + 44)
}

function drawCover(
  ctx: Context,
  book: Book,
  image: HTMLImageElement | null,
  font: string,
  x: number,
  y: number,
  w: number,
  angle: number
) {
  const h = (w * 4) / 3
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.shadowColor = 'rgba(0,0,0,0.20)'
  ctx.shadowBlur = w * 0.15
  ctx.shadowOffsetY = w * 0.045
  ctx.fillStyle = book.colour
  ctx.fillRect(-w / 2, -h, w, h)
  ctx.shadowColor = 'transparent'

  ctx.beginPath()
  ctx.rect(-w / 2, -h, w, h)
  ctx.clip()
  if (image) {
    const scale = Math.min(image.width / w, image.height / h)
    const sw = w * scale
    const sh = h * scale
    ctx.drawImage(
      image,
      (image.width - sw) / 2,
      (image.height - sh) / 2,
      sw,
      sh,
      -w / 2,
      -h,
      w,
      h
    )
  } else {
    ctx.fillStyle = readableInk(book.colour)
    ctx.font = `500 ${w * 0.1}px ${font}`
    drawLines(
      ctx,
      wrap(ctx, book.title, w * 0.8),
      -w * 0.4,
      -h + w * 0.2,
      w * 0.12
    )
  }
  ctx.restore()
}

export function makeShareImages(result: QuizResult) {
  const badge = loadImage('/quiz/baf-badge.png')
  const covers = Promise.all(result.shelf.map(({ cover }) => loadImage(cover)))
  const font = getComputedStyle(
    document.querySelector('.cookbook-quiz') ?? document.body
  ).fontFamily
  const title = result.headline.replace(/^(You’re|You're)/, 'I’m')
  const [main, second] = result.mix

  return shareOptions.map(async ({ format, design }) => {
    const story = format === 'Story'
    const shelf = design === 'Shelf'
    const canvas = document.createElement('canvas')
    canvas.width = width
    const height = (canvas.height = story ? 1920 : 1350)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas is unavailable')

    await document.fonts.ready
    const foreground = shelf ? ink : readableInk(main.col)
    ctx.fillStyle = shelf ? '#F0EEEB' : main.col
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = foreground
    ctx.font = `500 30px ${font}`
    ctx.fillText(
      shelf ? 'IF I WERE A SHELF' : 'MY COOKBOOK PERSONALITY',
      margin,
      122
    )

    if (shelf) {
      const images = await covers
      const { lines, size } = headline(ctx, title, font, 81, height * 0.24)
      drawLines(ctx, lines, margin, 208 + size, size * 1.12)

      const w = width * (story ? 0.38 : 0.32)
      const floor = height * (story ? 0.73 : 0.8)
      const spread = w * 0.53
      for (let i = result.shelf.length - 1; i >= 0; i--) {
        const bank = Math.floor(i / 2)
        const direction = i % 2 ? 1 : -1
        const x =
          result.shelf.length === 1
            ? width / 2
            : width / 2 + direction * (spread + bank * w * 0.39)
        drawCover(
          ctx,
          result.shelf[i],
          images[i],
          font,
          x,
          floor + bank * w * 0.035,
          bank ? w * 0.78 * 0.9 ** (bank - 1) : w,
          direction * (0.05 + bank * 0.045)
        )
      }
    } else {
      const logo = await badge
      if (logo) ctx.drawImage(logo, width - margin - 186, margin, 186, 186)

      const { lines, size } = headline(
        ctx,
        title,
        font,
        story ? 108 : 92,
        height * 0.31
      )
      const start = Math.max(
        330,
        (height - lines.length * size * 1.12) / 2 - 90
      )
      const end = drawLines(ctx, lines, margin, start + size, size * 1.12)
      ctx.font = `40px ${font}`
      const afterIntro = drawLines(
        ctx,
        wrap(ctx, main.line, width - 2 * margin),
        margin,
        end + 30,
        52
      )
      pill(
        ctx,
        main.name.replace(/^The /, ''),
        margin,
        afterIntro + 24,
        font,
        foreground,
        main.col
      )
      ctx.fillStyle = foreground
      ctx.font = `32px ${font}`
      ctx.fillText('with a sprinkle of', margin, afterIntro + 145)
      const offset = ctx.measureText('with a sprinkle of ').width + 10
      pill(
        ctx,
        second.name.replace(/^The /, ''),
        margin + offset,
        afterIntro + 100,
        font,
        second.col,
        readableInk(second.col)
      )
    }

    ctx.font = `29px ${font}`
    ctx.fillStyle = foreground
    ctx.fillText('What kind of cookbook are you?', margin, height - 120)
    ctx.fillText(
      `${window.location.host.replace(/^www\./, '')}/quiz · @booksabout.food`,
      margin,
      height - 72
    )

    return new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Could not create a share image'))
      }, 'image/png')
    })
  })
}
