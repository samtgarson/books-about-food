import type { ClientUser, TypedUser } from 'payload'

/**
 * Whether the user is an admin. Users from other auth collections (such as
 * MCP API keys used directly against the REST API) have no role, so they
 * never count.
 */
export function isAdmin(user: TypedUser | ClientUser | null | undefined) {
  if (!user || !('role' in user) || !Array.isArray(user.role)) return false
  return user.role.includes('admin')
}
