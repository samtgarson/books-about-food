import type { CollectionConfig } from 'payload'
import { imageUrl } from '../../../utils/image-url'
import { normaliseFile } from './hooks/normalise-file'

export const Images: CollectionConfig = {
  slug: 'images',
  access: {
    update: () => false
  },
  upload: {
    displayPreview: true,
    mimeTypes: ['image/*'],
    adminThumbnail: function ({ doc }) {
      return imageUrl(doc.filename as string, doc.prefix as string)
    },
    formatOptions: { format: 'png', options: { force: true } },
    imageSizes: [
      {
        name: 'blurPlaceholder',
        width: 4,
        height: undefined,
        position: 'center',
        formatOptions: {
          format: 'png',
          options: { quality: 20, force: true }
        }
      }
    ]
  },
  admin: {
    group: 'Resources',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'owner', 'imageType', 'caption']
  },
  hooks: {
    beforeOperation: [normaliseFile],
    beforeChange: [
      async function ({ data, req }) {
        if (!req?.payloadUploadSizes?.blurPlaceholder) return data
        const buffer = req.payloadUploadSizes.blurPlaceholder
        const placeholderUrl = `data:image/png;base64,${buffer.toString('base64')}`
        return {
          ...data,
          placeholderUrl
        }
      }
    ]
  },
  fields: [
    {
      name: 'placeholderUrl',
      type: 'text',
      admin: {
        readOnly: true
      }
    }
  ]
}
