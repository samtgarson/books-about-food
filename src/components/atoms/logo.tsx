import cn from 'classnames'
import Image from 'next/image'
import logo from 'src/assets/brand/logo.svg'

export function Logo({ className }: { className?: string }) {
  return (
    <Image
      src={logo}
      alt="Books About Food"
      className={cn('h-auto shrink-0', className)}
      loading="eager"
      decoding="sync"
      unoptimized
    />
  )
}
