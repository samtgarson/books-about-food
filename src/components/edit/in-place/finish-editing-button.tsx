import cn from 'classnames'
import { Button } from 'src/components/atoms/button'

export type FinishEditingButtonProps = {
  href: string
  loading?: boolean
  floating?: boolean
  className?: string
}

/**
 * On phones only the floating version shows, on larger screens only the inline
 * one. Render the floating one outside of any Container, as their isolated
 * stacking contexts would let later content cover it.
 */
export function FinishEditingButton({
  href,
  loading,
  floating,
  className
}: FinishEditingButtonProps) {
  return (
    <Button
      href={href}
      scroll={false}
      variant="dark"
      className={cn(
        floating
          ? 'inset-x-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-50 shadow-md max-sm:fixed sm:hidden'
          : 'max-sm:hidden',
        className
      )}
      loading={loading}
      replace
    >
      Finish Editing
    </Button>
  )
}
