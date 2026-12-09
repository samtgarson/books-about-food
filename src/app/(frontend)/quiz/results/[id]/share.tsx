import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { QuizResult } from '../../scoring'
import { makeShareImages, shareOptions } from './share-image'

// `src` is a data URL: iOS will only offer Save Image on a long press for
// images it can read itself, which excludes the page's blob URLs.
type SharePreview = { blob: Blob; url: string; src: string }
type ShareFormat = (typeof shareOptions)[number]['format']

const formats: { value: ShareFormat; label: string }[] = [
  { value: 'Story', label: 'Story' },
  { value: 'Post', label: 'Post' }
]

function dataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

function copyWithSelection(text: string) {
  const field = document.createElement('textarea')
  field.value = text
  field.readOnly = true
  field.style.position = 'fixed'
  field.style.opacity = '0'
  // Inside an open modal dialog only the dialog is interactive, so the
  // field has to live there for the selection to work.
  const host = document.querySelector('dialog[open]') ?? document.body
  host.append(field)
  field.select()
  field.setSelectionRange(0, text.length)
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    field.remove()
  }
}

export function QuizShare({ result }: { result: QuizResult }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [started, setStarted] = useState(false)
  const [previews, setPreviews] = useState<(SharePreview | null)[]>([])
  const [selected, setSelected] = useState(0)
  const format = shareOptions[selected].format
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const copiedTimer = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(copiedTimer.current), [])

  useEffect(() => {
    if (!started) return
    let active = true
    const urls: string[] = []
    void (async () => {
      const images = await Promise.allSettled(
        makeShareImages(result).map(async (image) => {
          const blob = await image
          return { blob, src: await dataUrl(blob) }
        })
      )
      if (!active) return
      const next = images.map((image) => {
        if (image.status === 'rejected') return null
        const url = URL.createObjectURL(image.value.blob)
        urls.push(url)
        return { ...image.value, url }
      })
      setPreviews(next)
      const first = next.findIndex(Boolean)
      if (first >= 0) setSelected((index) => (next[index] ? index : first))
    })()
    return () => {
      active = false
      for (const url of urls) URL.revokeObjectURL(url)
    }
  }, [started, result])

  async function copyLink() {
    const url = window.location.href.split('#')[0]
    const ok = (await writeClipboard(url)) || copyWithSelection(url)
    if (ok) {
      setCopied(true)
      window.clearTimeout(copiedTimer.current)
      copiedTimer.current = window.setTimeout(() => setCopied(false), 2500)
      setMessage('Link copied. Anyone with the link can see this result.')
    } else {
      setMessage(`Copy this link: ${url}`)
    }
  }

  async function shareImage(share: boolean) {
    const preview = previews[selected]
    if (!preview) return
    const { design } = shareOptions[selected]
    const filename = `my-cookbook-${design.toLowerCase()}-${format.toLowerCase()}.png`

    setMessage('')
    setBusy(true)
    try {
      const file = new File([preview.blob], filename, { type: 'image/png' })
      if (share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          text: window.location.href.split('#')[0]
        })
      } else {
        const link = document.createElement('a')
        link.href = preview.url
        link.download = filename
        link.click()
        setMessage('Image ready to save.')
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) {
        setMessage('Could not share the image. Try again or copy the link.')
      }
    } finally {
      setBusy(false)
    }
  }

  function chooseFormat(next: ShareFormat) {
    if (next === format) return
    const { design } = shareOptions[selected]
    const matches = shareOptions
      .map((option, i) => ({ ...option, i }))
      .filter((option) => option.format === next)
    const match =
      matches.find(
        (option) => option.design === design && previews[option.i]
      ) ??
      matches.find((option) => previews[option.i]) ??
      matches[0]
    setSelected(match.i)
  }

  const generating = started && !previews.length
  const previewStatus = generating
    ? 'Generating your graphics…'
    : previews.length > 0 && previews.some((preview) => !preview)
      ? 'Some images could not be generated. You can still copy your link.'
      : ''

  return (
    <>
      <button
        type="button"
        className="sharebtn"
        onClick={() => {
          setMessage('')
          setCopied(false)
          setStarted(true)
          dialog.current?.showModal()
        }}
      >
        Share your result <span aria-hidden="true">↗</span>
      </button>
      <dialog
        className="quiz-share"
        ref={dialog}
        aria-labelledby="quiz-share-title"
      >
        <div className="sheet-head">
          <h2 id="quiz-share-title">Share your result</h2>
          <form method="dialog">
            <button type="submit" className="x" aria-label="Close">
              ✕
            </button>
          </form>
        </div>
        <div className="share-formats" role="group" aria-label="Graphic size">
          {formats.map(({ value, label }) => (
            <button
              type="button"
              key={value}
              aria-pressed={format === value}
              onClick={() => chooseFormat(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div
          className="share-previews quiz-stagger"
          role="radiogroup"
          aria-label={`${format} graphics`}
          aria-busy={generating}
          key={format}
        >
          {shareOptions.map(({ format: optionFormat, design }, i) => {
            if (optionFormat !== format) return null
            const preview = previews[i]
            return (
              // The image stays outside the label: iOS gives no Save Image menu
              // for a long press on an image inside a form control's label.
              <div
                className="share-preview"
                data-format={format}
                key={`${format}-${design}`}
              >
                {preview ? (
                  <Image
                    src={preview.src}
                    width={1080}
                    height={format === 'Story' ? 1920 : 1350}
                    alt={`${format} graphic: ${design}`}
                    draggable
                    unoptimized
                    onClick={() => setSelected(i)}
                  />
                ) : (
                  <span className="share-placeholder" aria-hidden="true" />
                )}
                <label>
                  <input
                    type="radio"
                    name="quiz-share-graphic"
                    className="sr-only"
                    checked={selected === i}
                    disabled={!preview}
                    onChange={() => setSelected(i)}
                  />
                  {design}
                </label>
              </div>
            )
          })}
        </div>
        <div className="sheet-actions">
          <button className="go" type="button" onClick={copyLink}>
            {copied ? 'Link copied ✓' : 'Copy link'}
          </button>
          <button
            className="ghost"
            type="button"
            disabled={busy || !previews[selected]}
            onClick={() => shareImage(true)}
          >
            Share image
          </button>
          <button
            className="ghost"
            type="button"
            disabled={busy || !previews[selected]}
            onClick={() => shareImage(false)}
          >
            Save image
          </button>
        </div>
        <p className="sheet-note" role="status">
          {message || previewStatus}
        </p>
      </dialog>
    </>
  )
}
