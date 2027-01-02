import cn from 'classnames'
import { ComponentProps } from 'react'
import { AlertTriangle } from './icons'

export function ErrorMessage({
  className,
  children,
  ...props
}: ComponentProps<'div'>) {
  return (
    <div
      role="alert"
      data-error-message
      {...props}
      className={cn(
        className,
        'flex w-full shrink-0 items-center gap-3 border border-primary-red bg-primary-red/15 p-4 text-black'
      )}
    >
      <AlertTriangle
        size={24}
        strokeWidth={1}
        className="shrink-0 text-primary-red"
        aria-hidden
      />
      <p>{children}</p>
    </div>
  )
}
