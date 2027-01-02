'use server'

import type { File } from 'payload'
import sharp from 'sharp'
import { createImages } from 'src/core/services/images/create-images'
import { call } from 'src/utils/service'
import type { Area } from './cropper-sheet'

export async function upload(
  prefix: string,
  formData: FormData,
  cropArea?: Area
) {
  const blobs = formData.getAll('image') as Blob[]
  const files = await Promise.all(blobs.map(parseFile))

  if (files.length === 1 && cropArea) {
    files[0] = await cropImage(files[0], cropArea)
  }

  return call(createImages, {
    files
  })
}

async function parseFile(file: Blob): Promise<File> {
  return {
    data: Buffer.from(await file.arrayBuffer()),
    mimetype: file.type,
    name: file instanceof File ? file.name : 'upload',
    size: file.size
  }
}

async function cropImage(file: File, cropArea: Area): Promise<File> {
  const data = await sharp(file.data)
    .extract({
      left: cropArea.x,
      top: cropArea.y,
      width: cropArea.width,
      height: cropArea.height
    })
    .toFormat('png')
    .toBuffer()

  return {
    data,
    mimetype: 'image/png',
    name: 'cropped.png',
    size: data.byteLength
  }
}
