/**
 * Summarizes text by extracting the most important sentences.
 * Uses a simple extractive summarization approach:
 * - Scores sentences by word frequency
 * - Returns the top N highest-scoring sentences in original order
 */

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
  'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
  'could', 'should', 'may', 'might', 'shall', 'can', 'this', 'that',
  'these', 'those', 'it', 'its', 'i', 'you', 'he', 'she', 'we', 'they',
  'my', 'your', 'his', 'her', 'our', 'their', 'as', 'if', 'so', 'not',
  'no', 'up', 'out', 'about', 'into', 'than', 'then', 'also', 'just',
])

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
}

function buildWordFrequency(sentences) {
  const freq = {}
  for (const sentence of sentences) {
    for (const word of tokenize(sentence)) {
      freq[word] = (freq[word] || 0) + 1
    }
  }
  // Normalize by max frequency
  const maxFreq = Math.max(...Object.values(freq), 1)
  for (const word in freq) {
    freq[word] = freq[word] / maxFreq
  }
  return freq
}

function scoreSentence(sentence, wordFreq) {
  const words = tokenize(sentence)
  if (words.length === 0) return 0
  const total = words.reduce((sum, w) => sum + (wordFreq[w] || 0), 0)
  // Penalize very short or very long sentences slightly
  const lengthPenalty = Math.min(1, words.length / 5)
  return (total / words.length) * lengthPenalty
}

export function summarizeText(text, targetSentences = null) {
  const raw = text.trim()
  if (!raw) return ''

  // Split into sentences
  const sentences = raw
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10)

  if (sentences.length <= 3) {
    return sentences.join(' ')
  }

  const wordFreq = buildWordFrequency(sentences)

  // Score each sentence
  const scored = sentences.map((sentence, index) => ({
    sentence,
    index,
    score: scoreSentence(sentence, wordFreq),
  }))

  // Determine how many sentences to keep (roughly 30% of original, min 2, max 6)
  const keep = targetSentences ?? Math.max(2, Math.min(6, Math.ceil(sentences.length * 0.3)))

  // Pick top-scoring sentences, preserve original order
  const topSentences = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, keep)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence)

  return topSentences.join(' ')
}

export function getWordCount(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

export function getSentenceCount(text) {
  return text.trim()
    ? text
        .trim()
        .split(/(?<=[.!?])\s+/)
        .filter((s) => s.length > 0).length
    : 0
}
