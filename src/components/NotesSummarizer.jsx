import { useState, useCallback } from 'react'
import { summarizeText, getWordCount, getSentenceCount } from '../utils/summarize'
import './NotesSummarizer.css'

const PLACEHOLDER = `Paste or type your notes here...

For example:
Artificial intelligence is transforming industries across the globe. Machine learning algorithms can now process vast amounts of data to identify patterns that humans might miss. Natural language processing has made it possible for computers to understand and generate human language with remarkable accuracy. These advances are being applied in healthcare to diagnose diseases, in finance to detect fraud, and in transportation to enable self-driving vehicles. Despite these benefits, there are growing concerns about job displacement, privacy, and the ethical implications of autonomous decision-making systems. Researchers and policymakers are working together to establish guidelines that ensure AI development remains beneficial and aligned with human values.`

export default function NotesSummarizer() {
  const [notes, setNotes] = useState('')
  const [summary, setSummary] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const wordCount = getWordCount(notes)
  const sentenceCount = getSentenceCount(notes)
  const summaryWordCount = getWordCount(summary)

  const handleSummarize = useCallback(() => {
    setError('')
    if (!notes.trim()) {
      setError('Please enter some notes to summarize.')
      return
    }
    if (wordCount < 20) {
      setError('Your notes are too short. Please enter at least 20 words for a meaningful summary.')
      return
    }

    setIsLoading(true)
    setSummary('')

    setTimeout(() => {
      try {
        const result = summarizeText(notes)
        setSummary(result)
      } catch {
        setError('Something went wrong while summarizing. Please try again.')
      } finally {
        setIsLoading(false)
      }
    }, 700)
  }, [notes, wordCount])

  const handleClear = () => {
    setNotes('')
    setSummary('')
    setError('')
    setCopied(false)
  }

  const handleCopy = async () => {
    if (!summary) return
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const el = document.createElement('textarea')
      el.value = summary
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const compressionRatio =
    wordCount > 0 && summaryWordCount > 0
      ? Math.round((1 - summaryWordCount / wordCount) * 100)
      : null

  return (
    <div className="summarizer">
      {/* ── Header ── */}
      <header className="summarizer__header">
        <div className="summarizer__logo">
          <span className="summarizer__logo-icon" aria-hidden="true">✦</span>
          <span className="summarizer__logo-text">NoteSnap</span>
        </div>
        <p className="summarizer__tagline">Distill your notes into clear, concise summaries</p>
      </header>

      <main className="summarizer__main">
        {/* ── Input card ── */}
        <section className="summarizer__card" aria-label="Notes input">
          <div className="summarizer__card-header">
            <label className="summarizer__label" htmlFor="notes-input">
              Your Notes
            </label>
            <div className="summarizer__stats">
              <span className="summarizer__stat">{wordCount} words</span>
              <span className="summarizer__stat-divider">·</span>
              <span className="summarizer__stat">{sentenceCount} sentences</span>
            </div>
          </div>

          <textarea
            id="notes-input"
            className="summarizer__textarea"
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value)
              if (error) setError('')
            }}
            placeholder={PLACEHOLDER}
            aria-label="Notes input"
            aria-describedby={error ? 'notes-error' : undefined}
            spellCheck
          />

          {error && (
            <p id="notes-error" className="summarizer__error" role="alert">
              <span className="summarizer__error-icon" aria-hidden="true">⚠</span>
              {error}
            </p>
          )}

          <div className="summarizer__actions">
            <button
              className="summarizer__btn summarizer__btn--ghost"
              onClick={handleClear}
              disabled={!notes && !summary}
              aria-label="Clear all content"
            >
              Clear
            </button>
            <button
              className="summarizer__btn summarizer__btn--primary"
              onClick={handleSummarize}
              disabled={isLoading}
              aria-label="Summarize notes"
              aria-busy={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="summarizer__spinner" aria-hidden="true" />
                  Summarizing…
                </>
              ) : (
                <>
                  <span aria-hidden="true">✦</span>
                  Summarize
                </>
              )}
            </button>
          </div>
        </section>

        {/* ── Divider ── */}
        <div className="summarizer__divider" aria-hidden="true">result</div>

        {/* ── Output card ── */}
        <section
          className={`summarizer__card summarizer__card--output ${
            summary || isLoading ? 'summarizer__card--active' : ''
          }`}
          aria-live="polite"
          aria-label="Summary output"
        >
          <div className="summarizer__card-header">
            <label className="summarizer__label">Summary</label>
            <div className="summarizer__summary-meta">
              {compressionRatio !== null && (
                <span className="summarizer__badge">{compressionRatio}% shorter</span>
              )}
              {summary && (
                <button
                  className="summarizer__btn summarizer__btn--icon"
                  onClick={handleCopy}
                  aria-label="Copy summary to clipboard"
                  title="Copy to clipboard"
                >
                  {copied ? '✓ Copied' : '⎘ Copy'}
                </button>
              )}
            </div>
          </div>

          <div className="summarizer__output">
            {isLoading ? (
              <div className="summarizer__loading-state" aria-label="Generating summary">
                <div className="summarizer__pulse-line" style={{ width: '92%' }} />
                <div className="summarizer__pulse-line" style={{ width: '78%' }} />
                <div className="summarizer__pulse-line" style={{ width: '85%' }} />
              </div>
            ) : summary ? (
              <p className="summarizer__summary-text">{summary}</p>
            ) : (
              <div className="summarizer__empty-state">
                <span className="summarizer__empty-icon" aria-hidden="true">◈</span>
                <span>
                  Your summary will appear here after you click{' '}
                  <strong>Summarize</strong>.
                </span>
              </div>
            )}
          </div>

          {summary && (
            <div className="summarizer__output-stats">
              <span className="summarizer__stat">{summaryWordCount} words in summary</span>
              <span className="summarizer__stat-divider">·</span>
              <span className="summarizer__stat">from {wordCount} original words</span>
            </div>
          )}
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="summarizer__footer">
        <p>
          <span className="summarizer__footer-dot" aria-hidden="true" />
          Summarization runs entirely in your browser — your notes never leave your device.
        </p>
      </footer>
    </div>
  )
}
