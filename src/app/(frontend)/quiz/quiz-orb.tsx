'use client'

import { useEffect, useRef } from 'react'
import { QuizLogo } from './quiz-logo'

const cruise = 240
const maxSpeed = 2200

export function QuizOrb() {
  const orbRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const orb = orbRef.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const events = new AbortController()
    const options = { signal: events.signal }
    let right = 0
    let bottom = 0
    let x = window.innerWidth / 2 - orb.offsetWidth / 2
    let y = 20
    let vx = 190
    let vy = 145
    let frame = 0
    let last = 0
    let drag: { id: number; x: number; y: number; time: number } | undefined
    let press: { id: number; target: HTMLElement } | undefined
    let pointer: { x: number; y: number } | undefined

    function controlBelow(pointX: number, pointY: number) {
      const below = document
        .elementsFromPoint(pointX, pointY)
        .find((element) => !orb.contains(element))
      const control = below?.closest('button, a')
      return control instanceof HTMLElement ? control : undefined
    }

    function overOrb(pointX: number, pointY: number) {
      const radius = orb.offsetWidth / 2
      return Math.hypot(pointX - x - radius, pointY - y - radius) <= radius
    }

    function updatePassThrough() {
      const through =
        !drag &&
        pointer !== undefined &&
        overOrb(pointer.x, pointer.y) &&
        controlBelow(pointer.x, pointer.y) !== undefined
      orb.style.pointerEvents = through ? 'none' : ''
    }

    function place() {
      x = Math.max(0, Math.min(right, x))
      y = Math.max(0, Math.min(bottom, y))
      orb.style.transform = `translate3d(${x}px, ${y}px, 0)`
      updatePassThrough()
    }

    function resize() {
      right = Math.max(0, window.innerWidth - orb.offsetWidth)
      bottom = Math.max(0, window.innerHeight - orb.offsetHeight)
      place()
    }

    function tick(now: number) {
      frame = 0
      if (motion.matches || document.hidden || drag) return

      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
      last = now
      const speed = Math.max(1, Math.hypot(vx, vy))
      const nextSpeed = cruise + (speed - cruise) * Math.exp(-dt)
      vx *= nextSpeed / speed
      vy *= nextSpeed / speed
      x += vx * dt
      y += vy * dt

      if (x < 0 || x > right) vx = -vx
      if (y < 0 || y > bottom) vy = -vy
      place()
      frame = requestAnimationFrame(tick)
    }

    function resume() {
      if (frame || drag || motion.matches || document.hidden) return
      last = 0
      frame = requestAnimationFrame(tick)
    }

    orb.addEventListener(
      'pointerdown',
      (event) => {
        if (drag || press || event.button !== 0) return
        const control = controlBelow(event.clientX, event.clientY)
        if (control) {
          press = { id: event.pointerId, target: control }
          return
        }
        drag = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          time: performance.now()
        }
        vx = 0
        vy = 0
        orb.setPointerCapture(event.pointerId)
      },
      options
    )

    orb.addEventListener(
      'pointermove',
      (event) => {
        if (drag?.id !== event.pointerId) return
        const now = performance.now()
        const dt = Math.max(8, now - drag.time) / 1000
        const dx = event.clientX - drag.x
        const dy = event.clientY - drag.y
        vx = vx * 0.25 + (dx / dt) * 0.75
        vy = vy * 0.25 + (dy / dt) * 0.75
        drag.x = event.clientX
        drag.y = event.clientY
        drag.time = now
        x += dx
        y += dy
        place()
      },
      options
    )

    orb.addEventListener(
      'lostpointercapture',
      (event) => {
        if (drag?.id !== event.pointerId) return
        const speed = Math.hypot(vx, vy)
        if (performance.now() - drag.time > 120 || speed < 20) {
          vx = x < right / 2 ? 190 : -190
          vy = y < bottom / 2 ? 145 : -145
        } else if (speed > maxSpeed) {
          vx *= maxSpeed / speed
          vy *= maxSpeed / speed
        }
        drag = undefined
        resume()
      },
      options
    )

    orb.addEventListener(
      'pointerup',
      (event) => {
        if (press?.id !== event.pointerId) return
        const { target } = press
        press = undefined
        if (controlBelow(event.clientX, event.clientY) === target)
          target.click()
      },
      options
    )

    orb.addEventListener(
      'pointercancel',
      (event) => {
        if (press?.id === event.pointerId) press = undefined
      },
      options
    )

    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse' || event.buttons) return
        pointer = { x: event.clientX, y: event.clientY }
        updatePassThrough()
      },
      options
    )
    document.documentElement.addEventListener(
      'pointerleave',
      () => {
        pointer = undefined
        updatePassThrough()
      },
      options
    )

    window.addEventListener('resize', resize, options)
    document.addEventListener('visibilitychange', resume, options)
    motion.addEventListener('change', resume, options)
    resize()
    resume()

    return () => {
      events.abort()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={orbRef} className="quiz-orb">
      <QuizLogo size={152} />
    </div>
  )
}
