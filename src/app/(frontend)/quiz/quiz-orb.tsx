'use client'

import {
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useRef
} from 'react'
import { QuizLogo } from './quiz-logo'

const cruise = 240
const maxSpeed = 2200
const flightTime = 1100

type OrbEngine = ReturnType<typeof createOrbEngine>
type Point = { x: number; y: number }

const OrbContext = createContext<() => OrbEngine | null>(() => null)

// One sphere for the whole quiz, so it can carry on from the loading screen
// and fly into its place on the result.
export function QuizOrbProvider({ children }: { children: ReactNode }) {
  const orbRef = useRef<HTMLDivElement>(null)
  const engine = useRef<OrbEngine | null>(null)

  const getEngine = useCallback(function getEngine() {
    if (!engine.current && orbRef.current) {
      engine.current = createOrbEngine(orbRef.current)
    }
    return engine.current
  }, [])

  useEffect(() => {
    return () => {
      engine.current?.destroy()
      engine.current = null
    }
  }, [])

  return (
    <OrbContext value={getEngine}>
      {children}
      <div ref={orbRef} className="quiz-orb" hidden>
        <QuizLogo size={152} />
      </div>
    </OrbContext>
  )
}

/** Shows the sphere bouncing around the screen while this is mounted. */
export function QuizOrbRoam() {
  const getEngine = useContext(OrbContext)
  useEffect(() => getEngine()?.roam(), [getEngine])
  return null
}

/** Flies a roaming sphere into the place of the target element. */
export function useQuizOrbDock(target: RefObject<HTMLElement | null>) {
  const getEngine = useContext(OrbContext)
  useEffect(() => {
    if (target.current) getEngine()?.dock(target.current)
  }, [getEngine, target])
}

function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function bezier(from: number, control: number, to: number, t: number) {
  return (1 - t) ** 2 * from + 2 * (1 - t) * t * control + t ** 2 * to
}

function createOrbEngine(orb: HTMLDivElement) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const options = { signal: events.signal }
  let right = 0
  let bottom = 0
  let x = 0
  let y = 0
  let vx = 0
  let vy = 0
  let frame = 0
  let last = 0
  let roamers = 0
  let drag: { id: number; x: number; y: number; time: number } | undefined
  let press: { id: number; target: HTMLElement } | undefined
  let pointer: Point | undefined
  let flight:
    | { target: HTMLElement; start: number; from: Point; size: number }
    | undefined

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
      !flight &&
      pointer !== undefined &&
      overOrb(pointer.x, pointer.y) &&
      controlBelow(pointer.x, pointer.y) !== undefined
    orb.style.pointerEvents = through || flight ? 'none' : ''
  }

  function place() {
    x = Math.max(0, Math.min(right, x))
    y = Math.max(0, Math.min(bottom, y))
    orb.style.transform = `translate3d(${x}px, ${y}px, 0)`
    updatePassThrough()
  }

  function resize() {
    if (orb.hidden || flight) return
    right = Math.max(0, window.innerWidth - orb.offsetWidth)
    bottom = Math.max(0, window.innerHeight - orb.offsetHeight)
    place()
  }

  function tick(now: number) {
    frame = 0
    if (motion.matches || document.hidden || drag || flight || orb.hidden) {
      return
    }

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
    if (frame || drag || flight || orb.hidden) return
    if (motion.matches || document.hidden) return
    last = 0
    frame = requestAnimationFrame(tick)
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    drag = undefined
    press = undefined
  }

  function launch() {
    orb.hidden = false
    resize()
    x = right / 2
    y = Math.min(20, bottom)
    vx = 190
    vy = 145
    place()
    resume()
  }

  function hide() {
    stop()
    orb.hidden = true
    orb.style.pointerEvents = ''
  }

  function fly(now: number) {
    frame = 0
    if (!flight) return

    const t = Math.min(1, (now - flight.start) / flightTime)
    const progress = ease(t)
    const end = flight.target.getBoundingClientRect()
    const control = {
      x: (flight.from.x + end.left) / 2 + (end.left - flight.from.x) * 0.15,
      y: Math.min(flight.from.y, end.top) - 40
    }
    const scale = 1 + (end.width / flight.size - 1) * progress
    const flyX = bezier(flight.from.x, control.x, end.left, progress)
    const flyY = bezier(flight.from.y, control.y, end.top, progress)
    orb.style.transform = `translate3d(${flyX}px, ${flyY}px, 0) scale(${scale})`

    if (t < 1) {
      frame = requestAnimationFrame(fly)
      return
    }

    flight.target.style.visibility = ''
    flight = undefined
    if (roamers) launch()
    else hide()
  }

  orb.addEventListener(
    'pointerdown',
    (event) => {
      if (drag || press || flight || event.button !== 0) return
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

  return {
    roam() {
      roamers++
      if (orb.hidden && !flight) launch()
      return function release() {
        roamers--
        // A page that takes over the sphere mounts in the same commit, so
        // wait a moment before hiding it.
        setTimeout(() => {
          if (!roamers && !flight) hide()
        })
      }
    },
    dock(target: HTMLElement) {
      if (orb.hidden || flight) return
      if (motion.matches) {
        hide()
        return
      }
      stop()
      target.style.visibility = 'hidden'
      flight = {
        target,
        start: performance.now(),
        from: { x, y },
        size: orb.offsetWidth
      }
      updatePassThrough()
      frame = requestAnimationFrame(fly)
    },
    destroy() {
      events.abort()
      stop()
      if (flight) flight.target.style.visibility = ''
      flight = undefined
    }
  }
}
