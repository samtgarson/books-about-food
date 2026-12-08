'use client'

import Image from 'next/image'
import { type CSSProperties, type Ref, useEffect, useRef } from 'react'

const texturePath = '/quiz/baf-sphere-texture.png'
const fieldOfView = 26
const fill = 0.996
const restSpeed = (2 * Math.PI) / 4
const settleTime = 1.1
const maxSpeed = 40

export function QuizLogo({
  size,
  className = '',
  ref
}: {
  size: number
  className?: string
  ref?: Ref<HTMLSpanElement>
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    let cancelled = false
    let cleanup: (() => void) | undefined

    async function spin() {
      const three = await import('three')
      if (cancelled) return

      const options = {
        alpha: true,
        antialias: true,
        powerPreference: 'low-power' as const
      }
      if (
        !canvas.getContext('webgl2', options) &&
        !canvas.getContext('webgl', options)
      )
        return

      const renderer = new three.WebGLRenderer({ canvas, ...options })
      renderer.setClearColor(0, 0)

      const scene = new three.Scene()
      const camera = new three.PerspectiveCamera(fieldOfView, 1, 0.1, 100)
      const halfAngle = three.MathUtils.degToRad(fieldOfView / 2)
      camera.position.z = 1 / Math.sin(Math.atan(fill * Math.tan(halfAngle)))

      const material = new three.MeshBasicMaterial()
      const geometry = new three.SphereGeometry(1, 128, 96)
      const sphere = new three.Mesh(geometry, material)
      const pivot = new three.Group()
      pivot.rotation.z = three.MathUtils.degToRad(21)
      pivot.add(sphere)
      scene.add(pivot)

      const motion = matchMedia('(prefers-reduced-motion: reduce)')
      const events = new AbortController()
      const listenerOptions = { signal: events.signal }
      let visible = true
      let ready = false
      let frame = 0
      let lastFrame = 0
      let speed = motion.matches ? 0 : restSpeed
      let drag:
        | { pointer: number; x: number; time: number; speed: number }
        | undefined

      function draw() {
        frame = 0
        if (!ready || !visible || document.hidden) return

        const now = performance.now()
        const elapsed = Math.min(0.1, (now - lastFrame) / 1000)
        lastFrame = now
        if (!drag) {
          if (motion.matches) speed = 0
          else
            speed += (restSpeed - speed) * (1 - Math.exp(-elapsed / settleTime))
          sphere.rotation.y += speed * elapsed
        }

        renderer.render(scene, camera)
        if (!motion.matches && !drag) frame = requestAnimationFrame(draw)
      }

      function refresh() {
        if (!frame && ready && visible && !document.hidden) {
          lastFrame = performance.now()
          frame = requestAnimationFrame(draw)
        }
      }

      function resize() {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        renderer.setSize(size, size, false)
        refresh()
      }

      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        refresh()
      })
      observer.observe(canvas.parentElement!)

      document.addEventListener('visibilitychange', refresh, listenerOptions)
      motion.addEventListener('change', refresh, listenerOptions)
      window.addEventListener('resize', resize, listenerOptions)
      canvas.addEventListener(
        'pointerdown',
        (event) => {
          if (drag || event.button !== 0) return
          drag = {
            pointer: event.pointerId,
            x: event.clientX,
            time: performance.now(),
            speed: 0
          }
          canvas.setPointerCapture(event.pointerId)
        },
        listenerOptions
      )
      canvas.addEventListener(
        'pointermove',
        (event) => {
          if (drag?.pointer !== event.pointerId) return
          const now = performance.now()
          const turn =
            (event.clientX - drag.x) / Math.max(20, (size * fill) / 2)
          sphere.rotation.y += turn
          drag.speed =
            0.35 * drag.speed +
            (0.65 * turn * 1000) / Math.max(8, now - drag.time)
          drag.x = event.clientX
          drag.time = now
          refresh()
        },
        listenerOptions
      )
      canvas.addEventListener(
        'lostpointercapture',
        (event) => {
          if (drag?.pointer !== event.pointerId) return
          speed =
            performance.now() - drag.time < 120
              ? three.MathUtils.clamp(drag.speed, -maxSpeed, maxSpeed)
              : 0
          drag = undefined
          refresh()
        },
        listenerOptions
      )

      cleanup = () => {
        events.abort()
        observer.disconnect()
        cancelAnimationFrame(frame)
        canvas.hidden = true
        material.map?.dispose()
        material.dispose()
        geometry.dispose()
        renderer.dispose()
      }

      const texture = await new three.TextureLoader().loadAsync(texturePath)
      if (cancelled) {
        texture.dispose()
        return
      }
      texture.colorSpace = three.SRGBColorSpace
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
      material.map = texture
      material.needsUpdate = true
      resize()
      renderer.render(scene, camera)
      canvas.hidden = false
      ready = true
      refresh()
    }

    void (async () => {
      try {
        await spin()
      } catch {
        cleanup?.()
      }
    })()
    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [size])

  return (
    <span
      ref={ref}
      className={`quiz-logo ${className}`}
      style={{ '--quiz-logo-size': `${size}px` } as CSSProperties}
      role="img"
      aria-label="Books About Food"
    >
      <Image
        src="/quiz/baf-badge.png"
        width={size}
        height={size}
        alt=""
        loading="eager"
        unoptimized
      />
      <canvas ref={canvasRef} aria-hidden="true" hidden />
    </span>
  )
}
