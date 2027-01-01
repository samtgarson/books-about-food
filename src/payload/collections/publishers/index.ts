import type { CollectionConfig } from 'payload'
import { slugField } from '../../fields/slug'
import { revalidatePaths } from '../../plugins/cache-revalidation'
import {
  deletePublisherSearchResult,
  syncPublisherSearchResult
} from './hooks/sync-search-result'

export const Publishers: CollectionConfig = {
  slug: 'publishers',
  custom: {
    revalidatePaths: revalidatePaths((doc) => [
      `/publishers/${doc.slug}`,
      '/publishers',
      '/'
    ])
  },
  hooks: {
    afterChange: [syncPublisherSearchResult],
    afterDelete: [deletePublisherSearchResult]
  },
  admin: {
    group: 'Resources',
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'website'],
    preview({ slug }) {
      return `/publishers/${slug}`
    }
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        components: {
          Cell: {
            path: 'src/payload/components/fields/custom-title-cell.tsx',
            serverProps: {
              imageAttributeName: 'logo',
              imageShape: 'square'
            }
          }
        }
      }
    },
    slugField('name'),
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'images',
      hasMany: false
    },
    {
      name: 'symbol',
      type: 'upload',
      relationTo: 'images',
      hasMany: false,
      admin: {
        description:
          'Compact mark for book spines, ideally a black SVG with a transparent background. Falls back to the logo if empty.'
      }
    },
    {
      name: 'description',
      type: 'textarea'
    },
    {
      name: 'website',
      type: 'text'
    },
    {
      name: 'instagram',
      type: 'text'
    },
    {
      name: 'genericContact',
      type: 'email'
    },
    {
      name: 'directContact',
      type: 'email'
    },
    {
      name: 'house',
      type: 'relationship',
      relationTo: 'publishers',
      hasMany: false,
      label: 'Publishing House',
      admin: { position: 'sidebar' }
    },
    {
      name: 'imprints',
      type: 'join',
      collection: 'publishers',
      on: 'house',
      admin: { position: 'sidebar' }
    },
    {
      name: 'hiddenBooks',
      type: 'relationship',
      relationTo: 'books',
      hasMany: true,
      admin: {
        description: 'Books hidden from this publisher page',
        position: 'sidebar'
      }
    },
    {
      name: 'books',
      type: 'join',
      collection: 'books',
      on: 'publisher',
      admin: { defaultColumns: ['title', 'status', 'authors'] }
    },
    {
      name: 'memberships',
      type: 'join',
      collection: 'memberships',
      on: 'publisher',
      admin: {
        defaultColumns: ['user', 'role']
      }
    },
    {
      name: 'claimed',
      type: 'checkbox',
      virtual: true,
      // admin: { hidden: true },
      hooks: {
        afterRead: [
          async function ({ siblingData }) {
            return siblingData.memberships?.docs?.length > 0
          }
        ]
      }
    }
  ]
}
