import Color from 'color'
import { readFileSync } from 'fs'
import { readFile } from 'fs/promises'
import { ImageResponse } from 'next/og'
import { join } from 'node:path'
import { CSSProperties, ReactNode, type JSX } from 'react'

type FontOptions = Exclude<
  ConstructorParameters<typeof ImageResponse>[1],
  undefined
>['fonts']

export async function loadFonts(): Promise<FontOptions> {
  const [regularData, mediumData] = await Promise.all([
    readFile(join(process.cwd(), 'src/assets/fonts/AlloSharp-Regular.ttf')),
    readFile(join(process.cwd(), 'src/assets/fonts/AlloSharp-SemiBold.ttf'))
  ])

  return [
    {
      data: regularData,
      name: 'Allo',
      style: 'normal',
      weight: 400
    },
    {
      data: mediumData,
      name: 'Allo',
      style: 'normal',
      weight: 700
    }
  ]
}

const logo = readFileSync(
  join(process.cwd(), 'src/assets/brand/logo.svg'),
  'base64'
)

const dims = {
  width: 1200,
  height: 630,
  margin: 100,
  leftPadding: 36,
  gap: 100,
  logo: 150,
  logoTop: 64
}

export const size = { width: dims.width, height: dims.height }

async function response(content: JSX.Element) {
  const fonts = await loadFonts()

  return new ImageResponse(content, {
    width: dims.width,
    height: dims.height,
    fonts,
    debug: false,
    headers: {
      'Cache-Control': 'public, max-age=86400'
    }
  })
}

function Root({
  backgroundColor = '#fff',
  children
}: {
  backgroundColor?: string
  children: ReactNode
}) {
  return (
    <div
      style={{
        display: 'flex',
        width: dims.width,
        height: dims.height,
        backgroundColor,
        position: 'relative',
        paddingLeft: dims.margin + dims.leftPadding,
        paddingRight: dims.margin,
        paddingBottom: dims.margin,
        paddingTop: dims.margin,
        fontFamily: '"Allo"',
        color: new Color(backgroundColor).isDark() ? 'white' : 'black'
      }}
    >
      <img
        src={`data:image/svg+xml;base64,${logo}`}
        width={dims.logo}
        height={dims.logo}
        style={{
          position: 'absolute',
          top: dims.logoTop,
          left: dims.margin + dims.leftPadding
        }}
        alt=""
      />
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'nowrap',
          width: '100%'
        }}
      >
        {children}
      </div>
    </div>
  )
}

function Half({
  style = {},
  centered = false,
  children,
  right,
  expanded
}: {
  style?: CSSProperties
  centered?: boolean
  children: ReactNode
  right?: boolean
  expanded?: boolean | number
}) {
  const flex: CSSProperties = centered
    ? { alignItems: 'center', justifyContent: 'center' }
    : { alignItems: 'flex-start', justifyContent: 'flex-end', flexShrink: 1 }

  const expandedMargin =
    typeof expanded === 'number' ? expanded + dims.margin : dims.margin
  return (
    <div
      style={{
        display: 'flex',
        position: 'relative',
        flexDirection: 'column',
        marginLeft: right ? dims.gap : 0,
        marginRight: expanded ? expandedMargin * -1 : 0,
        marginTop: expanded ? expandedMargin * -1 : 0,
        marginBottom: expanded ? expandedMargin * -1 : 0,
        ...flex,
        ...style
      }}
    >
      {children}
    </div>
  )
}

function Title({
  children,
  style,
  maxLines = 3
}: {
  children: ReactNode
  style?: CSSProperties
  maxLines?: number
}) {
  return (
    <p
      style={{
        fontSize: 64,
        marginBottom: 0,
        ...(typeof children === 'string'
          ? { lineHeight: 1.2, ...clampLines(maxLines) }
          : { lineHeight: 1.4, flexDirection: 'column', gap: 6 }),
        ...style
      }}
    >
      {children}
    </p>
  )
}

function Description({ children }: { children: ReactNode }) {
  return (
    <p
      style={{
        fontSize: 32,
        opacity: 0.6,
        marginBottom: 0,
        ...clampLines(1)
      }}
    >
      {children}
    </p>
  )
}

// Text grows upwards towards the logo, so long text needs cutting short
function clampLines(lines: number): CSSProperties {
  return { display: 'block', lineClamp: lines, wordBreak: 'break-word' }
}

export const OGTemplate = { Root, Half, response, Title, Description }
