'use client'

import { Button } from 'src/components/atoms/button'
import { FinishEditingButton } from 'src/components/edit/in-place/finish-editing-button'
import { useNav } from 'src/components/nav/context'
import { useEditProfile } from './context'

export function EditProfileButton({
  className,
  floating
}: {
  className?: string
  floating?: boolean
}) {
  const { editMode, profile, loading: saving } = useEditProfile()
  const { internalLoading } = useNav()
  const href = `/people/${profile.slug}`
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
      replace
      className={className}
      loading={loading}
      variant={profile.userId ? 'secondary' : 'primary'}
    >
      Edit Profile
    </Button>
  )
}
