export const quizRegions = [
  { label: 'United Kingdom', value: 'UK' },
  { label: 'United States', value: 'US' },
  { label: 'Australia', value: 'AU' }
] as const

export type QuizRegion = (typeof quizRegions)[number]['value']
