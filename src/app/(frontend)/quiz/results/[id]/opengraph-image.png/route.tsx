import { notFound } from 'next/navigation'
import { quizPreviewImage } from '../../../preview-image'
import { getQuizResult } from '../../../results'

export async function GET(
  _request: Request,
  { params }: RouteContext<'/quiz/results/[id]/opengraph-image.png'>
) {
  const { id } = await params
  const result = await getQuizResult(id)
  if (!result) notFound()

  return quizPreviewImage(result)
}
