import type { CollectionConfig } from 'payload'
import { isAdmin } from '../../access/is-admin'

export const QuizResults: CollectionConfig = {
  slug: 'quiz-results',
  admin: {
    hidden: ({ user }) => !isAdmin(user),
    group: 'Resources',
    description: 'Private gift card draw entries from the cookbook quiz.',
    defaultColumns: ['drawEmail', 'drawCountry', 'drawEnteredAt']
  },
  lockDocuments: false,
  access: {
    create: () => false,
    read: ({ req }) =>
      isAdmin(req.user) ? { drawEnteredAt: { exists: true } } : false,
    update: () => false,
    delete: () => false
  },
  fields: [
    { name: 'snapshot', type: 'json', required: true },
    { name: 'drawEmail', type: 'email', unique: true },
    {
      name: 'drawCountry',
      type: 'select',
      options: [
        { label: 'United Kingdom', value: 'UK' },
        { label: 'United States', value: 'US' },
        { label: 'Australia', value: 'AU' }
      ]
    },
    { name: 'drawEnteredAt', type: 'date' }
  ]
}
