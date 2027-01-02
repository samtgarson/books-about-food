import type { CollectionBeforeChangeHook, PayloadRequest } from 'payload'
import sharp from 'sharp'
import { isSvg } from '../svg'

const PLACEHOLDER_WIDTH = 4

export const addPlaceholder: CollectionBeforeChangeHook = async function ({
  data,
  req
}) {
  const buffer = await placeholderBuffer(req)
  if (!buffer) return data

  return {
    ...data,
    placeholderUrl: `data:image/png;base64,${buffer.toString('base64')}`
  }
}

/** Payload doesn't generate image sizes for SVGs, so render those here. */
async function placeholderBuffer(req?: PayloadRequest) {
  if (req?.file && isSvg(req.file)) {
    return sharp(req.file.data).resize(PLACEHOLDER_WIDTH).png().toBuffer()
  }

  return req?.payloadUploadSizes?.blurPlaceholder
}
