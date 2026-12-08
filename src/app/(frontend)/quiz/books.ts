import books from './books.json'

// The 300 cookbooks from the original quiz: the top 100 for each region, with
// their archetypes, tags and covers.
export type Book = (typeof books)[number]
export { books }

export function bookTags(book: Book) {
  return [
    book.speed,
    book.mood,
    book.diet,
    book.cuisine,
    book.social,
    book.gear,
    book.aesthetic,
    ...(book.extraTags ?? [])
  ]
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
function bookName(b: Book) {
  if (OVERRIDE[b.title]) return OVERRIDE[b.title]
  const pw = b.title.match(/^The Pioneer Woman Cooks: (.*)$/)
  if (pw) return `the Pioneer Woman's ${pw[1].replace(/^The /, '')}`
  let t = b.title
  const i = t.indexOf(':')
  if (i > 0 && !SERIES.some((s) => t.startsWith(s))) t = t.slice(0, i)
  t = t.replace(/ \(.*\)$/, '')
  const a = b.author
  const multi = /&|,|\//.test(a)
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
/** The result headline, e.g. "You're mostly Jamie's 30-Minute Meals, with a pinch of Dishoom" */
export function headline(main: Book, side: Book, top: number, second: number) {
  const text = `${LEAD[(top * 7 + second) % 3]} ${bookName(main)}, with ${DASH[second]} ${bookName(side)}`
  return /[!?.]$/.test(text) ? text : text + '.'
}
