'use client'

import { Button } from 'src/components/atoms/button'
import { Edit2 } from 'src/components/atoms/icons'
import { FinishEditingButton } from 'src/components/edit/in-place/finish-editing-button'
import { useNav } from 'src/components/nav/context'
import { useEditPublisher } from './context'

export function EditPublisherButton({
  className,
  floating
}: {
  className?: string
  floating?: boolean
}) {
  const { editMode, publisher, loading: saving } = useEditPublisher()
  const { internalLoading } = useNav()
  const href = `/publishers/${publisher.slug}`
  const loading = saving || internalLoading

  if (editMode) {
    return (
      <FinishEditingButton
        href={href}
        floating={floating}
        className={className}
        loading={loading}
      />
    )
  }
  if (floating) return null

  return (
    <Button
      href={`${href}/edit`}
      scroll={false}
      variant="tertiary"
      className={className}
      loading={loading}
      replace
    >
      <Edit2 strokeWidth={1} />
      Edit Publisher
    </Button>
  )
}
