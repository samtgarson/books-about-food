import { randomUUID } from 'crypto'
import {
  APIError,
  type CollectionBeforeOperationHook,
  type File
} from 'payload'
import sharp from 'sharp'

const SVG_RENDER_SIZE = 1200

/**
 * All images are stored as PNGs. Payload converts other raster formats via
 * `formatOptions`, but passes SVGs through untouched, so render those here.
 */
export const normaliseFile: CollectionBeforeOperationHook = async function ({
  operation,
  req
}) {
  if (!['create', 'update'].includes(operation) || !req.file) return

  if (isSvg(req.file)) {
    const data = await renderSvg(req.file.data)
    req.file = {
      ...req.file,
      data,
      size: data.byteLength,
      mimetype: 'image/png'
    }
  }

  req.file.name = `${randomUUID()}.png`
}

function isSvg({ mimetype, name }: File) {
  return (
    mimetype.startsWith('image/svg+xml') || name.toLowerCase().endsWith('.svg')
  )
}

async function renderSvg(data: Buffer) {
  try {
    return await sharp(data)
      .resize({
        width: SVG_RENDER_SIZE,
        height: SVG_RENDER_SIZE,
        fit: 'inside'
      })
      .png()
      .toBuffer()
  } catch {
    throw new APIError(
      'This SVG could not be read. Please check the file or upload a PNG instead.',
      400,
      undefined,
      true
    )
  }
}
