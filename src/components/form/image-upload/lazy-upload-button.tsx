import dynamic from 'next/dynamic'
import { Loader } from 'src/components/atoms/loader'

export const LazyImageUploadButton = dynamic(
  async () => (await import('./upload-button')).ImageUploadButton,
  { loading: () => <Loader /> }
)
