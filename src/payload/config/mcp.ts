import { mcpPlugin } from '@payloadcms/plugin-mcp'
import type { Access, CollectionConfig } from 'payload'
import { isAdmin } from '../access/is-admin'

type Capabilities = {
  find?: boolean
  create?: boolean
  update?: boolean
  delete?: boolean
}

const readOnly: Capabilities = { find: true }
const editable: Capabilities = { find: true, create: true, update: true }

function adminOnly({ req }: Parameters<Access>[0]) {
  return isAdmin(req.user)
}

/**
 * Only admins can see or manage MCP API keys, as each key acts on behalf of
 * the user it belongs to.
 */
function restrictApiKeysToAdmins(
  collection: CollectionConfig
): CollectionConfig {
  return {
    ...collection,
    access: {
      ...collection.access,
      admin: adminOnly,
      read: adminOnly,
      create: adminOnly,
      update: adminOnly,
      delete: adminOnly
    }
  }
}

/**
 * Exposes an MCP server at `/api/mcp`. Clients authenticate with an API key
 * created in the admin under MCP → API Keys, and each key can further limit
 * which of the capabilities below it may use.
 *
 * Collections holding personal data (users, quiz results, invitations,
 * favourites) and system collections are deliberately left out, and no
 * collection allows deletes.
 */
export const mcp = mcpPlugin({
  overrideApiKeyCollection: restrictApiKeysToAdmins,
  collections: {
    books: {
      enabled: editable,
      description: 'Cookbooks, with their contributors, publisher and tags.'
    },
    profiles: {
      enabled: editable,
      description:
        'People who make cookbooks (authors, photographers, designers, etc).'
    },
    publishers: { enabled: editable, description: 'Cookbook publishers.' },
    collections: {
      enabled: editable,
      description: 'Curated collections of books.'
    },
    features: {
      enabled: editable,
      description: 'Featured books, with a tag line and an end date.'
    },
    'featured-profiles': {
      enabled: editable,
      description: 'Profiles featured on the site.'
    },
    faqs: { enabled: editable, description: 'Frequently asked questions.' },
    tags: { enabled: editable, description: 'Tags used to categorise books.' },
    'tag-groups': { enabled: editable, description: 'Groups of tags.' },
    jobs: {
      enabled: editable,
      description: 'Roles a contributor can have on a book.'
    },
    locations: {
      enabled: editable,
      description: 'Places that profiles are based in.'
    },
    images: { enabled: readOnly, description: 'Uploaded images.' },
    claims: {
      enabled: readOnly,
      description: 'Requests from users to claim a profile.'
    },
    memberships: {
      enabled: readOnly,
      description: 'Links between users and the publishers they belong to.'
    }
  }
})
