import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDrawStatus } from '../../draw'
import { getQuizResult, quizResultPath } from '../../results'
import { DrawForm } from './draw-form'
import { ResultView } from './result-view'

export const dynamic = 'force-dynamic'
type Props = PageProps<'/quiz/results/[id]'>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const result = await getQuizResult(id)
  if (!result) notFound()

  const path = quizResultPath(id)
  return {
    title: result.headline,
    description: result.mix[0].line,
    robots: { index: false, follow: true },
    alternates: { canonical: path },
    openGraph: {
      title: result.headline,
      description: result.mix[0].line,
      url: path,
      images: [{ url: `${path}/opengraph-image.png`, width: 1200, height: 630 }]
    },
    twitter: {
      card: 'summary_large_image',
      title: result.headline,
      description: result.mix[0].line,
      images: [`${path}/opengraph-image.png`]
    }
  }
}

export default async function ResultPage({ params }: Props) {
  const { id } = await params
  const result = await getQuizResult(id)
  if (!result) notFound()

  const drawStatus = await getDrawStatus(id)
  const draw = drawStatus ? (
    <DrawForm key={id} id={id} entered={drawStatus === 'entered'} />
  ) : null

  return <ResultView result={result} draw={draw} />
}
