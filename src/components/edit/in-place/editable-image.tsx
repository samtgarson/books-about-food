import { ReactNode } from 'react'
import { Edit2, Trash2 } from 'src/components/atoms/icons'
import { LazyImageUploadButton } from 'src/components/form/image-upload/lazy-upload-button'

export type EditableImageProps = {
  editMode: boolean
  children: ReactNode
  onSave: (id: string | null) => void
  croppeable?: boolean
  showDelete?: boolean
}

export function EditableImage({
  editMode,
  children,
  onSave,
  croppeable = false,
  showDelete = true
}: EditableImageProps) {
  return (
    <div className="relative pr-5">
      {children}
      {editMode && (
        <div className="absolute top-0 right-0 flex gap-1">
          <LazyImageUploadButton
            croppable={croppeable}
            prefix="profile-avatars"
            className="flex h-10 min-w-10 items-center justify-center bg-white px-2"
            onSuccess={([{ id }]) => onSave(id)}
          >
            <Edit2 strokeWidth={1} size={24} />
          </LazyImageUploadButton>
          {showDelete && (
            <button
              className="flex h-10 w-10 items-center justify-center bg-white"
              onClick={() => onSave(null)}
            >
              <Trash2 strokeWidth={1} size={24} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
