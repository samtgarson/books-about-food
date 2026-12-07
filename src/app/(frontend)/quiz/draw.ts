import { cookies } from 'next/headers'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { getPayloadClient } from 'src/core/services/utils/payload'

const cookieName = 'quiz-draw-result'
const closesAt = new Date('2027-01-08T00:00:00Z')

export function drawIsOpen() {
  return Date.now() < closesAt.getTime()
}

function drawSignature(id: string) {
  const secret = process.env.PAYLOAD_SECRET
  if (!secret) return
  return createHmac('sha256', secret)
    .update(`quiz-draw:${id}`)
    .digest('base64url')
}

export async function rememberDrawResult(id: string) {
  const signature = drawSignature(id)
  if (!signature || !drawIsOpen()) return

  const jar = await cookies()
  jar.set(cookieName, `${id}.${signature}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/quiz',
    expires: closesAt
  })
}

export async function ownsDrawResult(id: string) {
  const signature = drawSignature(id)
  if (!signature) return false

  const jar = await cookies()
  const actual = Buffer.from(jar.get(cookieName)?.value ?? '')
  const expected = Buffer.from(`${id}.${signature}`)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export async function getDrawStatus(id: string) {
  if (!drawIsOpen() || !(await ownsDrawResult(id))) return null

  const payload = await getPayloadClient()
  const result = await payload.findByID({
    collection: 'quiz-results',
    id,
    depth: 0,
    select: { drawEnteredAt: true },
    disableErrors: true,
    overrideAccess: true
  })

  if (!result) return null
  return result.drawEnteredAt ? 'entered' : 'open'
}
