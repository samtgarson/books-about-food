'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { usePathname } from 'next/navigation'
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react'
import { LogoAnimation } from '../atoms/logo-animation'
import { useSheet } from '../sheets/global-sheet'

function findClosestAnchor(
  element: EventTarget | null
): HTMLAnchorElement | null {
  while (
    element &&
    element instanceof HTMLElement &&
    element.tagName.toLowerCase() !== 'a'
  ) {
    element = element.parentElement
  }
  return element as HTMLAnchorElement
}

export type TransitionControl = {
  show(): void
}

type TransitionProps = {
  setInternalLoading: (loading: boolean) => void
}

export const Transition = forwardRef<TransitionControl, TransitionProps>(
  function Transition({ setInternalLoading }, ref) {
    const [show, setShow] = useState(false)
    const pathname = usePathname()
    const timer = useRef<NodeJS.Timeout | null>(null)
    const { closeSheet } = useSheet()

    useImperativeHandle(ref, () => ({
      show: () => setShow(true)
    }))

    const handleClick = useCallback(
      (e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return
        const anchor = findClosestAnchor(e.target)
        if (!anchor || anchor.target === '_blank') return
        if (anchor.href === window.location.href + '#') return
        try {
          const targetHref = new URL(anchor.href).pathname
          if (
            targetHref === window.location.pathname ||
            anchor.hasAttribute('data-no-transition')
          ) {
            setInternalLoading(true)
            return
          }

          closeSheet()
          timer.current = setTimeout(() => {
            setShow(true)
          }, 100)
          // eslint-disable-next-line no-empty
        } catch {}
      },
      [closeSheet, setInternalLoading]
    )

    useEffect(() => {
      if (timer.current) {
        clearTimeout(timer.current)
        timer.current = null
      }

      setShow(false)
      setInternalLoading(false)
    }, [pathname, setInternalLoading])

    useEffect(() => {
      window.addEventListener('click', handleClick)
      return () => window.removeEventListener('click', handleClick)
    }, [handleClick])

    return (
      <AnimatePresence>
        {show && (
          <motion.div
            key="transition"
            role="status"
            aria-label="One moment please"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { delay: 0.1 } }}
            className="fixed inset-0 z-page-transition flex items-center justify-center bg-grey"
          >
            <LogoAnimation className="size-45 sm:size-60" />
          </motion.div>
        )}
      </AnimatePresence>
    )
  }
)
