import { useRef, useState } from 'react'
import type { QuizResult } from '../../scoring'
import { makeShareImage } from './share-image'

export function QuizShare({ result }: { result: QuizResult }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [format, setFormat] = useState<'Story' | 'Post'>('Story')
  const [design, setDesign] = useState<'Personality' | 'Shelf'>('Personality')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function copyLink() {
    const url = window.location.href
    try {
      await navigator.clipboard.writeText(url)
      setMessage('Link copied. Anyone with the link can see this result.')
    } catch {
      setMessage(url)
    }
  }

  async function shareImage(share: boolean) {
    setMessage('')
    setBusy(true)
    try {
      const blob = await makeShareImage(result, format, design)
      const filename = `my-cookbook-${design.toLowerCase()}-${format.toLowerCase()}.png`
      const file = new File([blob], filename, { type: 'image/png' })
      if (share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: window.location.href })
      } else {
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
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

  return (
    <>
      <button
        type="button"
        className="sharebtn"
        onClick={() => {
          setMessage('')
          dialog.current?.showModal()
        }}
      >
        Share this result <span aria-hidden="true">↗</span>
      </button>
      <dialog
        className="quiz-share"
        ref={dialog}
        aria-labelledby="quiz-share-title"
      >
        <div className="sheet-head">
          <h2 id="quiz-share-title">Share this result</h2>
          <form method="dialog">
            <button type="submit" className="x" aria-label="Close">
              ✕
            </button>
          </form>
        </div>
        <div className="seg" aria-label="Image format" role="group">
          {(['Story', 'Post'] as const).map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={value === format}
              onClick={() => setFormat(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="seg" aria-label="Image design" role="group">
          {(['Personality', 'Shelf'] as const).map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={value === design}
              onClick={() => setDesign(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="sheet-actions">
          <button className="go" type="button" onClick={copyLink}>
            Copy link
          </button>
          <button
            className="ghost"
            type="button"
            disabled={busy}
            onClick={() => shareImage(true)}
          >
            Share image
          </button>
          <button
            className="ghost"
            type="button"
            disabled={busy}
            onClick={() => shareImage(false)}
          >
            Save image
          </button>
        </div>
        <p className="sheet-note" role="status">
          {message}
        </p>
      </dialog>
    </>
  )
}
