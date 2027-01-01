export const SVG_MIME_TYPE = 'image/svg+xml'

export function isSvg({ mimetype, name }: { mimetype: string; name: string }) {
  return (
    mimetype.startsWith(SVG_MIME_TYPE) || name.toLowerCase().endsWith('.svg')
  )
}
