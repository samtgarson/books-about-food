'use client'

import cn from 'classnames'
import { buttonClasses } from 'src/components/atoms/button'
import { LazyImageUploadButton } from 'src/components/form/image-upload/lazy-upload-button'
import { useEditPublisher } from './context'

export function AddLogoButton({ className }: { className?: string }) {
  const { editMode, publisher, onSave } = useEditPublisher()

  if (!editMode || publisher.logo) return null
  return (
    <LazyImageUploadButton
      prefix="profile-avatars"
      className={buttonClasses({
        className: cn('flex items-center justify-center', className)
      })}
      onSuccess={([{ id }]) => onSave({ logo: id })}
    >
      Add Logo
    </LazyImageUploadButton>
  )
}
