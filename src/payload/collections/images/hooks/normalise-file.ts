import { randomUUID } from 'crypto'
import { APIError, type CollectionBeforeOperationHook } from 'payload'
import sharp from 'sharp'
import { isSvg, SVG_MIME_TYPE } from '../svg'

/**
 * Give every upload a unique name. SVGs are kept as vectors, everything else is
 * converted to PNG by Payload via `formatOptions`.
 */
export const normaliseFile: CollectionBeforeOperationHook = async function ({
  operation,
  req
}) {
  if (!['create', 'update'].includes(operation) || !req.file) return

  if (!isSvg(req.file)) {
    req.file.name = `${randomUUID()}.png`
    return
  }

  const data = await cleanSvg(req.file.data)
  req.file = {
    ...req.file,
    data,
    size: data.byteLength,
    mimetype: SVG_MIME_TYPE,
    name: `${randomUUID()}.svg`
  }
}

/**
 * Payload skips its check for scripts and other unsafe content when an SVG
 * starts with an XML declaration, so remove it (and any byte order mark).
 */
async function cleanSvg(data: Buffer) {
  try {
    const source = new TextDecoder('utf-8', { fatal: true }).decode(data)
    const cleaned = Buffer.from(
      source.trimStart().replace(/^<\?xml[^>]*\?>\s*/i, '')
    )
    const { format } = await sharp(cleaned).metadata()
    if (format !== 'svg') throw new Error('Not an SVG')
    return cleaned
  } catch {
    throw new APIError(
      'This SVG could not be read. Please check the file or upload a PNG instead.',
      400,
      undefined,
      true
    )
  }
}
