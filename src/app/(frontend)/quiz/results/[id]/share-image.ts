import type { QuizResult } from '../../scoring'

export async function makeShareImage(
  result: QuizResult,
  format: 'Story' | 'Post',
  design: 'Personality' | 'Shelf'
) {
  const canvas = document.createElement('canvas')
  const width = (canvas.width = 1080)
  const height = (canvas.height = format === 'Story' ? 1920 : 1350)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is unavailable')

  const [main, second] = result.mix
  const shelf = design === 'Shelf'
  const background = shelf ? '#F0EEEB' : main.col
  const channels = background
    .slice(1)
    .match(/../g)!
    .map((channel) => parseInt(channel, 16) / 255)
  const light = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  )
  const ink =
    0.2126 * light[0] + 0.7152 * light[1] + 0.0722 * light[2] > 0.2
      ? '#1D1D1B'
      : '#FFFFFF'

  ctx.fillStyle = background
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = ink
  ctx.font = '30px system-ui'
  ctx.fillText(shelf ? 'IF I WERE A SHELF' : 'MY COOKBOOK PERSONALITY', 86, 122)

  const words = result.headline.replace(/^You’re|^You're/, 'I’m').split(' ')
  let y = shelf ? 232 : Math.round(height * 0.33)
  const fontSize = shelf ? 65 : 83
  ctx.font = `${fontSize}px system-ui`
  let line = ''
  for (const word of words) {
    if (line && ctx.measureText(`${line} ${word}`).width > 908) {
      ctx.fillText(line, 86, y)
      y += fontSize * 1.14
      line = word
    } else {
      line = line ? `${line} ${word}` : word
    }
  }
  ctx.fillText(line, 86, y)

  if (shelf) {
    const books = result.shelf.slice(0, format === 'Story' ? 10 : 5)
    const covers = await Promise.all(
      books.map(async ({ cover }) => {
        if (!cover) return null
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.src = cover
        try {
          await image.decode()
          return image
        } catch {
          return null
        }
      })
    )

    const coverWidth = 160
    const coverHeight = 216
    for (const [i, book] of books.entries()) {
      const x = 86 + (i % 5) * 187
      const top = y + 100 + Math.floor(i / 5) * 252
      const image = covers[i]
      if (image) {
        const scale = Math.min(
          image.width / coverWidth,
          image.height / coverHeight
        )
        const sourceWidth = coverWidth * scale
        const sourceHeight = coverHeight * scale
        ctx.drawImage(
          image,
          (image.width - sourceWidth) / 2,
          (image.height - sourceHeight) / 2,
          sourceWidth,
          sourceHeight,
          x,
          top,
          coverWidth,
          coverHeight
        )
      } else {
        ctx.fillStyle = book.colour
        ctx.fillRect(x, top, coverWidth, coverHeight)
      }
    }
  } else {
    ctx.font = '36px system-ui'
    ctx.fillText(main.line, 86, y + 110, 908)
    ctx.fillText(`${main.name} · ${second.name}`, 86, y + 178, 908)
  }

  ctx.font = '29px system-ui'
  ctx.fillStyle = ink
  ctx.fillText('What kind of cookbook are you?', 86, height - 120)
  ctx.fillText(
    `${window.location.host}/quiz · @booksabout.food`,
    86,
    height - 72
  )

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('Could not create a share image'))
    }, 'image/png')
  })
}
