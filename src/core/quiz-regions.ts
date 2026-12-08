export const quizRegions = [
  { label: 'United Kingdom', value: 'UK', prize: '£30' },
  { label: 'United States', value: 'US', prize: 'US$30' },
  { label: 'Australia', value: 'AU', prize: 'A$30' }
] as const

export type QuizRegion = (typeof quizRegions)[number]['value']
