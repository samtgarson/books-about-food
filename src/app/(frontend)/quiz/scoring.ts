import { z } from 'zod'
import archetypes from './archetypes.json'
import books from './books.json'
import questions from './questions.json'

export const quizRegion = z.enum(['UK', 'US', 'AU'])
type Book = (typeof books)[number]

const personality = z.object({
  code: z.string(),
  name: z.string(),
  line: z.string(),
  who: z.string(),
  dash: z.string(),
  col: z.string(),
  points: z.number()
})

export const resultSnapshot = z.object({
  region: quizRegion,
  headline: z.string(),
  mix: z.array(personality).min(2),
  shelf: z
    .array(
      z.object({
        title: z.string(),
        author: z.string(),
        year: z.number(),
        cover: z.string().nullable(),
        colour: z.string(),
        reasons: z.array(z.string())
      })
    )
    .min(2)
})

export type QuizResult = z.infer<typeof resultSnapshot>

export const submission = z
  .object({
    region: quizRegion,
    picks: z.array(z.number().int().nonnegative()).length(questions.length)
  })
  .refine(({ picks }) =>
    picks.every((pick, i) => pick < questions[i].answers.length)
  )

export function scoreQuiz({
  region,
  picks
}: z.infer<typeof submission>): QuizResult {
  const points = new Map(archetypes.map(({ code }) => [code, 0]))
  const lastMain = new Map<string, number>()
  const tags = new Map<string, number>()

  picks.forEach((pick, i) => {
    const answer = questions[i].answers[pick]
    points.set(answer.main, points.get(answer.main)! + 2)
    points.set(answer.support, points.get(answer.support)! + 1)
    lastMain.set(answer.main, i)
    for (const tag of answer.tags) tags.set(tag, (tags.get(tag) ?? 0) + 1)
  })

  const order = archetypes
    .map((archetype, index) => ({
      ...archetype,
      index,
      points: points.get(archetype.code)!
    }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        (lastMain.get(b.code) ?? -1) - (lastMain.get(a.code) ?? -1)
    )
  const [main, second] = order

  const list = books
    .filter(
      (book) =>
        book.region === region &&
        (!tags.has('No pudding') ||
          (book.mood !== 'Sweet' && book.diet !== 'Baking'))
    )
    .sort((a, b) => a.rank - b.rank)

  const bookTags = (book: Book) => [
    book.speed,
    book.mood,
    book.diet,
    book.cuisine,
    book.social,
    book.gear,
    book.aesthetic,
    ...(book.extraTags ?? [])
  ]
  const ranked = list
    .map((book) => ({
      book,
      points:
        (book.main === main.code ? 6 : book.support === main.code ? 3 : 0) +
        (book.main === second.code ? 3 : book.support === second.code ? 1 : 0) +
        bookTags(book).reduce((sum, tag) => sum + (tags.get(tag) ?? 0), 0) +
        [0, 1.5, 0.75, 0][book.tier]
    }))
    .sort((a, b) => b.points - a.points)
    .map(({ book }) => book)

  const lead: Book[] = []
  for (const matches of [
    (book: Book) => book.main === main.code,
    (book: Book) => book.main === main.code || book.support === main.code,
    (book: Book) => book.main === second.code
  ]) {
    lead.push(
      ranked.find((book) => matches(book) && !lead.includes(book)) ??
        ranked.find((book) => !lead.includes(book))!
    )
  }

  const headline = phrase(lead[0], lead[2], main.index, second.index)
  const headlineBooks = [lead[0], lead[2]]
  const shelf = [
    ...headlineBooks,
    ...ranked.filter(
      (book) =>
        (book.main === main.code || book.main === second.code) &&
        !headlineBooks.includes(book)
    )
  ].slice(0, 10)

  return {
    region,
    headline: /[!?.]$/.test(headline) ? headline : headline + '.',
    mix: order
      .filter((entry) => entry.points > 0)
      .map(({ index: _index, ...entry }) => entry),
    shelf: shelf.map((book) => ({
      title: book.title,
      author: book.author,
      year: book.year,
      cover: book.cover
        ? `/quiz/${book.cover}`
        : book.openLibraryCover
          ? `https://covers.openlibrary.org/b/id/${book.openLibraryCover}-L.jpg`
          : null,
      colour: archetypes.find(({ code }) => code === book.main)!.col,
      reasons: bookTags(book)
        .filter((tag) => tags.has(tag))
        .slice(0, 3)
    }))
  }
}
const SHORT: Record<string, string> = {
  'Nagi Maehashi': 'Nagi',
  'Jamie Oliver': 'Jamie',
  'Nigella Lawson': 'Nigella',
  'Yotam Ottolenghi': 'Ottolenghi',
  'J. Kenji Lopez-Alt': 'Kenji'
}
const SERIES = [
  'Bored of Lunch',
  'Pinch of Nom',
  'Lean in 15',
  'Cravings',
  'Deliciously Ella',
  'Magnolia Table',
  'Half Baked Harvest',
  'Skinnytaste',
  'The Skinnytaste',
  'Smitten Kitchen',
  'Barefoot Contessa'
]
const OVERRIDE: Record<string, string> = {
  'RecipeTin Eats: Tonight': "Nagi's RecipeTin Eats: Tonight",
  "Arnott's The Cookbook": "the Arnott's Cookbook",
  'Eat! An Italian Cookbook': "Sooshi Mango's Eat!",
  "Children's Birthday Cake Book": "the Women's Weekly Birthday Cake Book",
  'The Food I Love': "Neil Perry's The Food I Love",
  'Modern Classics Book 1': "Donna Hay's Modern Classics",
  'Australian Fish and Seafood Cookbook':
    'the Australian Fish and Seafood Cookbook',
  'First Nations Food Companion': 'the First Nations Food Companion',
  COOK: "Karen Martini's Cook",
  'Everyday Cooking for Thermomix Families': "Thermomix's Everyday Cooking",
  "You're Welcome": "Raymond Tan's You're Welcome",
  'Baking School: The Bread Ahead Cookbook': "Bread Ahead's Baking School",
  "The Doctor's Kitchen": "Dr Rupy's Doctor's Kitchen",
  'Cooking at Home': "David Chang's Cooking at Home",
  'Binging with Babish': 'Binging with Babish',
  Zahav: "Michael Solomonov's Zahav",
  'The Cook You Want to Be': "Andy Baraghani's The Cook You Want to Be",
  'Lean in 15: The Shift Plan': "Joe Wicks's Lean in 15",
  "Fitwaffle's Baking It Easy": "Fitwaffle's Baking It Easy",
  "Fitwaffle's Baked In One": "Fitwaffle's Baked In One",
  'The Great British Bake Off: How to Bake': "the Bake Off's How to Bake",
  'The Great British Bake Off Big Book of Baking':
    'the Bake Off Big Book of Baking',
  'One: Simple One-Pan Wonders': "Jamie's One-Pan Wonders",
  'One: Pot, Pan, Planet': "Anna Jones's One Pot, Pan, Planet",
  'Bored of Lunch: The Healthy Slow Cooker Book':
    "Bored of Lunch's Healthy Slow Cooker",
  'Bored of Lunch: The Healthy Air Fryer Book':
    "Bored of Lunch's Healthy Air Fryer",
  'Bored of Lunch: Healthy Slow Cooker Even Easier':
    "Bored of Lunch's Slow Cooker Even Easier",
  'Bored of Lunch Healthy Air Fryer: 30 Minute Meals':
    "Bored of Lunch's 30-Minute Air Fryer",
  'Bored of Lunch: Six Ingredient Slow Cooker':
    "Bored of Lunch's Six Ingredient Slow Cooker",
  'The Instant Pot Electric Pressure Cooker Cookbook':
    'the Instant Pot Cookbook',
  'Joshua Weissman: An Unapologetic Cookbook':
    "Joshua Weissman's Unapologetic Cookbook",
  'Matty Matheson: A Cookbook': "Matty Matheson's Cookbook",
  'Martha: The Cookbook': "Martha Stewart's Martha",
  Cookies: "NYT Cooking's Cookies",
  Appetites: "Bourdain's Appetites",
  Cravings: "Chrissy Teigen's Cravings",
  Jerusalem: "Ottolenghi's Jerusalem",
  'River Cottage Veg Every Day!':
    "Hugh Fearnley-Whittingstall's River Cottage Veg",
  "Spud Man's Spudtacular Baked Potato Cookbook": "Spud Man's Spudtacular",
  'Plant-Based on a Budget Quick & Easy':
    "Toni Okamoto's Plant-Based on a Budget",
  'The Art of Eating Well': "the Hemsleys' Art of Eating Well",
  'The Complete Cookbook for Young Chefs':
    "America's Test Kitchen's Young Chefs",
  'The Happy in a Hurry Cookbook': "the Doocys' Happy in a Hurry Cookbook",
  'The Simply Happy Cookbook': "the Doocys' Simply Happy Cookbook",
  'Goon with the Spoon': "Snoop Dogg and E-40's Goon with the Spoon",
  'Dishoom: From Bombay with Love': 'Dishoom',
  'Honey & Co: At Home': 'Honey & Co at Home',
  'Big Has: Home': "Hasan Semay's Big Has Home",
  'Cooking: Simply and Well, for One or Many':
    "Jeremy Lee's Cooking Simply and Well",
  'The Instant Pot Miracle': 'the Instant Pot Miracle',
  'Joy of Cooking (2019 edition)': 'the Joy of Cooking',
  "Heroes' Feast: The Official Dungeons & Dragons Cookbook":
    "the D&D Heroes' Feast"
}
const bookName = (b: Book) => {
  if (OVERRIDE[b.title]) return OVERRIDE[b.title]
  const pw = b.title.match(/^The Pioneer Woman Cooks: (.*)$/)
  if (pw) return `the Pioneer Woman's ${pw[1].replace(/^The /, '')}`
  let t = b.title
  const i = t.indexOf(':')
  if (i > 0 && !SERIES.some((s) => t.startsWith(s))) t = t.slice(0, i)
  t = t.replace(/ \(.*\)$/, '')
  const a = b.author,
    multi = /&|,|\//.test(a)
  const named =
    a
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .some((w) => b.title.toLowerCase().includes(w.toLowerCase())) ||
    SERIES.some((s) => b.title.startsWith(s))
  if (multi || named) return t.replace(/^The /, 'the ')
  return `${SHORT[a] || a}'s ${t.replace(/^The /, '')}`
}
// How the second archetype is folded in: each one has its own kitchen verb
const DASH = [
  'a ladleful of',
  'a quick splash of',
  'a blast of',
  'a light sprinkle of',
  'a handful of',
  'a squeeze of',
  'a pinch of',
  'a dusting of',
  'a slow knead of',
  'a measured dash of',
  'a generous pour of',
  'a dollop of'
]
const LEAD = ["You're", "You're mostly", "You're pure"]
const phrase = (main: Book, side: Book, top: number, second: number) =>
  `${LEAD[(top * 7 + second) % 3]} ${bookName(main)}, with ${DASH[second]} ${bookName(side)}`
