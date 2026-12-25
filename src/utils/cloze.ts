export type ClozeSegment =
  | { type: 'text'; value: string }
  | { type: 'blank'; value: string; keyword: string; index: number }

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Splits study text into plain segments and interactive masked keyword blanks.
 * Matches longer keywords first so overlapping terms mask cleanly.
 */
export function buildClozeSegments(content: string, keywords: string[]): {
  segments: ClozeSegment[]
  matchedKeywords: string[]
  unmatchedKeywords: string[]
} {
  const cleaned = Array.from(
    new Set(keywords.map((kw) => kw.trim()).filter((kw) => kw.length > 0))
  ).sort((a, b) => b.length - a.length)

  if (cleaned.length === 0 || !content) {
    return {
      segments: [{ type: 'text', value: content }],
      matchedKeywords: [],
      unmatchedKeywords: cleaned,
    }
  }

  const pattern = new RegExp(`(${cleaned.map(escapeRegExp).join('|')})`, 'g')
  const segments: ClozeSegment[] = []
  const matchedSet = new Set<string>()
  let lastIndex = 0
  let blankIndex = 0

  for (const match of content.matchAll(pattern)) {
    const start = match.index ?? 0
    const token = match[0]
    if (start > lastIndex) {
      segments.push({ type: 'text', value: content.slice(lastIndex, start) })
    }
    segments.push({
      type: 'blank',
      value: token,
      keyword: token,
      index: blankIndex++,
    })
    matchedSet.add(token)
    lastIndex = start + token.length
  }

  if (lastIndex < content.length) {
    segments.push({ type: 'text', value: content.slice(lastIndex) })
  }

  const unmatchedKeywords = keywords
    .map((kw) => kw.trim())
    .filter((kw, idx, arr) => kw.length > 0 && arr.indexOf(kw) === idx && !matchedSet.has(kw))

  return {
    segments,
    matchedKeywords: Array.from(matchedSet),
    unmatchedKeywords,
  }
}
