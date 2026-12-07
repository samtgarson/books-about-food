import type { Where } from 'payload'
import { Image } from 'src/core/models/image'
import { quizRegions, type QuizRegion } from 'src/core/quiz-regions'
import type { Payload } from 'src/core/services/utils/payload'
import { isHsl, toColorString } from 'src/utils/types'
import type { QuizResult } from './scoring'

const baking = 'Sweets & Baking'
const catalogueTags: Record<string, string[]> = {
  Baking: [baking],
  Sweet: [baking],
  'Mixer & oven': [baking],
  'Kid-friendly': ['For Kids'],
  'Plant-forward': ['Plant-based', 'Vegetarian', 'Vegan'],
  'East & SE Asian': [
    'Chinese',
    'Filipino',
    'Indonesian',
    'Japanese',
    'Korean',
    'Malaysian',
    'Singaporean',
    'Taiwanese',
    'Thai',
    'Vietnamese'
  ],
  'South Asian': [
    'Bangladeshi',
    'Indian',
    'Nepalese',
    'Pakistani',
    'Punjabi',
    'Sri Lankan'
  ],
  'Mediterranean & Middle East': [
    'Mediterranean',
    'Middle Eastern',
    'Greek',
    'Lebanese',
    'Moroccan',
    'Persian',
    'Turkish'
  ]
}
const titleTerms = [
  'Air fryer',
  'Baking',
  'Family',
  'One pan',
  'Pressure cooker',
  'Quick',
  'Slow cooker',
  'Vegan',
  'Weeknight'
]
const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

function quizBookFilter(region?: QuizRegion): Where {
  return {
    status: { equals: 'published' },
    ...(region && { quizRegions: { equals: region } })
  }
}

export async function getAvailableQuizRegions(payload: Payload) {
  const counts = await Promise.all(
    quizRegions.map(({ value }) =>
      payload.count({
        collection: 'books',
        where: quizBookFilter(value)
      })
    )
  )

  return quizRegions.filter((_, i) => counts[i].totalDocs > 0)
}

export async function findQuizBooks(
  payload: Payload,
  preferences: Map<string, number>,
  fallbackColour: string,
  region?: QuizRegion
): Promise<QuizResult['shelf']> {
  const [{ docs: candidates }, { docs: tags }] = await Promise.all([
    payload.find({
      collection: 'books',
      where: quizBookFilter(region),
      select: { title: true, subtitle: true, releaseDate: true, tags: true },
      pagination: false,
      depth: 0
    }),
    payload.find({
      collection: 'tags',
      select: { name: true },
      pagination: false,
      depth: 0
    })
  ])
  const tagNames = new Map(tags.map(({ id, name }) => [id, name]))
  const weights = [...preferences].map(([label, weight]) => ({
    label,
    weight,
    tags: (catalogueTags[label] ?? [label]).map(normalize),
    title: titleTerms.includes(label) ? ` ${normalize(label)} ` : null
  }))

  const ranked = candidates
    .flatMap((book) => {
      const names = (book.tags ?? []).flatMap((tag) => {
        const name = tagNames.get(typeof tag === 'string' ? tag : tag.id)
        return name ? [name] : []
      })
      if (preferences.has('No pudding') && names.includes(baking)) return []

      const title = ` ${normalize(`${book.title} ${book.subtitle ?? ''}`)} `
      const reasons = new Set<string>()
      let score = 0
      for (const preference of weights) {
        const tag = names.find((name) =>
          preference.tags.includes(normalize(name))
        )
        if (tag || (preference.title && title.includes(preference.title))) {
          score += preference.weight
          reasons.add(tag ?? preference.label)
        }
      }

      return [{ book, score, reasons: [...reasons].slice(0, 3) }]
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        (b.book.releaseDate ?? '').localeCompare(a.book.releaseDate ?? '') ||
        a.book.title.localeCompare(b.book.title) ||
        a.book.id.localeCompare(b.book.id)
    )
    .slice(0, 10)
  if (!ranked.length) return []

  const { docs } = await payload.find({
    collection: 'books',
    where: {
      id: { in: ranked.map(({ book }) => book.id) },
      ...quizBookFilter(region)
    },
    select: {
      title: true,
      slug: true,
      authors: true,
      releaseDate: true,
      coverImage: true,
      backgroundColor: true
    },
    populate: {
      profiles: { name: true },
      images: { url: true, prefix: true, filename: true }
    },
    pagination: false,
    depth: 1
  })
  const byId = new Map(docs.map((book) => [book.id, book]))

  return ranked.flatMap(({ book: candidate, reasons }) => {
    const book = byId.get(candidate.id)
    if (!book) return []

    const image = typeof book.coverImage === 'object' ? book.coverImage : null
    return [
      {
        slug: book.slug,
        title: book.title,
        author: (book.authors ?? [])
          .flatMap((author) =>
            typeof author === 'string' ? [] : [author.name]
          )
          .join(' • '),
        year: book.releaseDate
          ? new Date(book.releaseDate).getUTCFullYear()
          : null,
        cover: image ? new Image(image, book.title).src : null,
        colour: isHsl(book.backgroundColor)
          ? toColorString(book.backgroundColor)
          : fallbackColour,
        reasons
      }
    ]
  })
}
