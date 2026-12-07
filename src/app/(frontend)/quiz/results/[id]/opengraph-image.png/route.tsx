import { notFound } from 'next/navigation'
import { OGTemplate } from 'src/utils/image-response-helpers'
import { getQuizResult } from '../../../results'

export async function GET(
  _request: Request,
  { params }: RouteContext<'/quiz/results/[id]/opengraph-image.png'>
) {
  const { id } = await params
  const result = await getQuizResult(id)
  if (!result) notFound()

  return OGTemplate.response(
    <OGTemplate.Root backgroundColor="#F0EEEB">
      <OGTemplate.Half>
        <OGTemplate.Title>What kind of cookbook are you?</OGTemplate.Title>
        <OGTemplate.Title>{result.headline}</OGTemplate.Title>
      </OGTemplate.Half>
      <OGTemplate.Half right>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            fontSize: 36
          }}
        >
          {result.mix.slice(0, 2).map((entry) => (
            <div
              key={entry.code}
              style={{ display: 'flex', alignItems: 'center', gap: 16 }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  backgroundColor: entry.col,
                  borderRadius: 24
                }}
              />
              {entry.name}
            </div>
          ))}
        </div>
      </OGTemplate.Half>
    </OGTemplate.Root>
  )
}
